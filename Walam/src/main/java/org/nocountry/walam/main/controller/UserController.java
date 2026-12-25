package org.nocountry.walam.main.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.model.dto.UpdateUserDTO;
import org.nocountry.walam.main.model.dto.UserDTO;
import org.nocountry.walam.main.service.UserService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Datos del usuario con sesión. */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/users")
    public UserDTO getProfile(Authentication authentication) {
        return userService.getProfile(authentication.getName());
    }

    @PutMapping("/user-update")
    public String updateProfile(@Valid @RequestBody UpdateUserDTO request, Authentication authentication) {
        userService.updateUser(authentication.getName(), request);
        return "User updated successfully";
    }
}
