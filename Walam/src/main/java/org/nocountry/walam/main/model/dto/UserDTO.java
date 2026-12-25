package org.nocountry.walam.main.model.dto;

import lombok.Builder;
import lombok.Data;
import org.nocountry.walam.main.model.entity.enums.Country;
import org.nocountry.walam.main.model.entity.enums.Role;

import java.io.Serializable;
import java.time.LocalDate;

@Data
@Builder
public class UserDTO implements Serializable {

    private Integer id;
    private String username;
    private String alias;
    private String firstName;
    private String lastName;
    private String noIdentidad;
    private String email;
    private String phone;
    private LocalDate birthday;
    private boolean active;
    private Role role;
    private Country country;
    private AccountDTO account;
    private CardDTO card;
}
