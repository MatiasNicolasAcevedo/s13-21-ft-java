package org.nocountry.walam.main.service.impl;

import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.common.error.ConflictException;
import org.nocountry.walam.main.common.error.NotFoundException;
import org.nocountry.walam.main.model.dto.AccountDTO;
import org.nocountry.walam.main.model.dto.CardDTO;
import org.nocountry.walam.main.model.dto.TransactionDTO;
import org.nocountry.walam.main.model.dto.UpdateUserDTO;
import org.nocountry.walam.main.model.dto.UserDTO;
import org.nocountry.walam.main.model.entity.User;
import org.nocountry.walam.main.model.repository.UserRepository;
import org.nocountry.walam.main.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDTO getProfile(String username) {
        return toDTO(find(username));
    }

    @Override
    public void updateUser(String username, UpdateUserDTO request) {
        User user = find(username);
        if (userRepository.existsByNoIdentidadAndIdNot(request.noIdentidad(), user.getId())) {
            throw new ConflictException("Ese documento ya está registrado en otra cuenta.");
        }
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setNoIdentidad(request.noIdentidad());
        user.setCountry(request.country());
        user.setPhone(request.phone());
        user.setBirthday(request.birthday());
    }

    private User find(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new NotFoundException("No encontramos tu usuario."));
    }

    private static UserDTO toDTO(User user) {
        UserDTO.UserDTOBuilder userDTOBuilder = UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .noIdentidad(user.getNoIdentidad())
                .email(user.getEmail())
                .country(user.getCountry())
                .phone(user.getPhone())
                .birthday(user.getBirthday())
                .active(user.isActive())
                .role(user.getRole())
                .alias(user.getAlias());

        if (user.getCard() != null) {
            userDTOBuilder.card(CardDTO.builder()
                    .id(user.getCard().getId())
                    .cardHolder(user.getCard().getCardHolder())
                    .cardNumber(user.getCard().getCardNumber())
                    .cvv(user.getCard().getCvv())
                    .creationDate(user.getCard().getCreationDate())
                    .expirationDate(user.getCard().getExpirationDate())
                    .active(user.getCard().isActive())
                    .build());
        }

        return userDTOBuilder
                .account(AccountDTO.builder()
                        .id(user.getAccount().getId())
                        .cvu(user.getAccount().getCvu())
                        .balance(user.getAccount().getBalance())
                        .numberAccount(user.getAccount().getNumberAccount())
                        .transactions(user.getAccount().getTransactions().stream().map(TransactionDTO::from).toList())
                        .build())
                .build();
    }
}
