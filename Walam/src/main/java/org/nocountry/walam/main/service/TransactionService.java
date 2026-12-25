package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.dto.TransactionDTO;

public interface TransactionService {

    void deposit(String username, double amount);

    void withdraw(String username, double amount);

    void transfer(String username, String destinyAccount, double amount);

    TransactionDTO getTransaction(String username, Integer id);
}
