package org.nocountry.walam.main.service;

import org.nocountry.walam.main.model.dto.UpdateUserDTO;
import org.nocountry.walam.main.model.dto.UserDTO;

public interface UserService {

    UserDTO getProfile(String username);

    UserDTO updateUser(String username, UpdateUserDTO request);
}
