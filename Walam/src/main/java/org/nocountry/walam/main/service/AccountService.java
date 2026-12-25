package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.entity.Account;


public interface AccountService {

    Account saveAccount(Account account);


    boolean existsByNumberAccount(String numberAccount);

    boolean existsByCvu(String cvu);


}
