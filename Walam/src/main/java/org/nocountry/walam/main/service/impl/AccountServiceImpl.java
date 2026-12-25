package org.nocountry.walam.main.service.impl;


import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.model.entity.Account;
import org.nocountry.walam.main.model.repository.AccountRepository;
import org.nocountry.walam.main.service.AccountService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
@Transactional
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;

    public Account saveAccount(Account account) {
        return accountRepository.save(account);
    }

    public boolean existsByNumberAccount(String numberAccount) {
        return accountRepository.existsByNumberAccount(numberAccount);
    }
    public boolean existsByCvu(String cvu){
        return accountRepository.existsByCvu(cvu);
    }


}