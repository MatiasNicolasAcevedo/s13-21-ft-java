package org.nocountry.walam.main.service.impl;

import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.common.error.InsufficientFundsException;
import org.nocountry.walam.main.common.error.InvalidRequestException;
import org.nocountry.walam.main.common.error.NotFoundException;
import org.nocountry.walam.main.model.dto.TransactionDTO;
import org.nocountry.walam.main.model.entity.Account;
import org.nocountry.walam.main.model.entity.Transaction;
import org.nocountry.walam.main.model.entity.enums.TransactionType;
import org.nocountry.walam.main.model.repository.AccountRepository;
import org.nocountry.walam.main.model.repository.TransactionRepository;
import org.nocountry.walam.main.service.TransactionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.function.Predicate;

@Service
@Transactional
@RequiredArgsConstructor
public class TransactionServiceImpl implements TransactionService {

    private static final String NO_ACCOUNT = "No encontramos tu cuenta.";

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;

    @Override
    public void deposit(String username, BigDecimal amount) {
        Account account = accountOf(username);
        account.setBalance(account.getBalance().add(amount));
        record(account, TransactionType.DEPOSIT, account, account, amount);
    }

    @Override
    public void withdraw(String username, BigDecimal amount) {
        Account account = accountOf(username);
        subtract(account, amount);
        record(account, TransactionType.WITHDRAW, account, account, amount);
    }

    @Override
    public void transfer(String username, String destinyAccount, BigDecimal amount) {
        List<Account> accounts = accountRepository.lockForTransfer(username, destinyAccount);
        Account origin = find(accounts, account -> account.getUser().getUsername().equals(username), NO_ACCOUNT);
        if (destinyAccount.equals(origin.getNumberAccount())) {
            throw new InvalidRequestException("No podés transferirte a tu propia cuenta.");
        }
        Account destiny = find(accounts, account -> account.getNumberAccount().equals(destinyAccount),
                "No encontramos esa cuenta. Revisá el número.");
        subtract(origin, amount);
        destiny.setBalance(destiny.getBalance().add(amount));
        record(origin, TransactionType.WITHDRAW, origin, destiny, amount);
        record(destiny, TransactionType.DEPOSIT, origin, destiny, amount);
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionDTO getTransaction(String username, Integer id) {
        return transactionRepository.findByIdAndAccountUserUsername(id, username)
                .map(TransactionDTO::from)
                .orElseThrow(() -> new NotFoundException("No encontramos ese movimiento."));
    }

    private Account accountOf(String username) {
        return accountRepository.lockByUsername(username).orElseThrow(() -> new NotFoundException(NO_ACCOUNT));
    }

    private static Account find(List<Account> accounts, Predicate<Account> condition, String notFound) {
        return accounts.stream().filter(condition).findFirst().orElseThrow(() -> new NotFoundException(notFound));
    }

    private static void subtract(Account account, BigDecimal amount) {
        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientFundsException();
        }
        account.setBalance(account.getBalance().subtract(amount));
    }

    private void record(Account owner, TransactionType type, Account origin, Account destiny, BigDecimal amount) {
        transactionRepository.save(Transaction.builder()
                .account(owner)
                .type(type)
                .originAccount(origin.getNumberAccount())
                .destinyAccount(destiny.getNumberAccount())
                .amount(amount)
                .date(LocalDateTime.now())
                .build());
    }
}
