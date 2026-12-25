package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.dto.TransactionDTO;

import java.math.BigDecimal;

public interface TransactionService {

    void deposit(String username, BigDecimal amount);

    void withdraw(String username, BigDecimal amount);

    void transfer(String username, String destinyAccount, BigDecimal amount);

    TransactionDTO getTransaction(String username, Integer id);
}
