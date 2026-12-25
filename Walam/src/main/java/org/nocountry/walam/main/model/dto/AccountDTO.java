package org.nocountry.walam.main.model.dto;

import lombok.Builder;
import lombok.Data;
import org.nocountry.walam.main.model.entity.User;

import java.math.BigDecimal;
import java.io.Serializable;

@Data
@Builder
public class AccountDTO implements Serializable {

    private Integer id;
    private String numberAccount;
    private String cvu;
    private BigDecimal balance;
}
