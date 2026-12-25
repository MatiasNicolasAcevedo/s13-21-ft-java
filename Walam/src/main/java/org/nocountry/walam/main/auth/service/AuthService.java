package org.nocountry.walam.main.auth.service;

import lombok.RequiredArgsConstructor;
import org.nocountry.walam.main.auth.response.AuthResponse;
import org.nocountry.walam.main.auth.request.LoginRequest;
import org.nocountry.walam.main.auth.request.RegisterRequest;
import org.nocountry.walam.main.common.error.ConflictException;
import org.nocountry.walam.main.model.entity.Account;
import org.nocountry.walam.main.model.entity.enums.Role;
import org.nocountry.walam.main.model.entity.User;
import org.nocountry.walam.main.model.repository.UserRepository;
import org.nocountry.walam.main.service.AccountService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.List;


import static org.nocountry.walam.main.utils.UtilsAccount.generateAccountNumber;
import static org.nocountry.walam.main.utils.UtilsAccount.generateCvu;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final AccountService accountService;

    /**
     * Realiza la autenticación del usuario utilizando las credenciales proporcionadas,
     * busca al usuario en la base de datos,
     * genera un token JWT basado en la información del usuario autenticado
     * y lo devuelve encapsulado en un objeto AuthResponse.
     * */
    public AuthResponse login(LoginRequest loginRequest) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.username(), loginRequest.password()));

        UserDetails userDetails = userRepository.findByUsername(loginRequest.username()).orElseThrow();
        String token = jwtService.getToken(userDetails);

        return AuthResponse.builder()
                           .token(token)
                           .build();
    }

    @Transactional
    public AuthResponse register(RegisterRequest registerRequest) {
        if (userRepository.existsByUsername(registerRequest.username())) {
            throw new ConflictException("Ese nombre de usuario ya está en uso.");
        }
        User user = User.builder()
                .username(registerRequest.username())
                .password(passwordEncoder.encode(registerRequest.password()))
                .email(registerRequest.email())
                .active(true) // Por defecto los usuarios estarán activos.
                .role(Role.USER) // Por defecto los nuevos usuarios tendrán el rol USER.
                .build();

        String alias= generateAlias();

        while(userRepository.existsByAlias(alias)){
            alias = generateAlias();
        }
        user.setAlias(alias);

        String numberAccount = generateAccountNumber();

        while (accountService.existsByNumberAccount(numberAccount)){
            numberAccount = generateAccountNumber();
        }

        String cvu = generateCvu();

        while (accountService.existsByCvu(cvu)){
            cvu = generateCvu();
        }

        Account account = Account.builder()
                        .numberAccount(numberAccount)
                        .balance(BigDecimal.ZERO)
                        .cvu(cvu)
                        .build();

        user.setAccount(account);
        account.setUser(user);
        accountService.saveAccount(account);
        userRepository.save(user);

        return AuthResponse
                .builder()
                .token(jwtService.getToken(user))
                .build();
    }

    private static final int MAX_ALIAS_LENGTH = 25;
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final List<String> palabras = Arrays.asList(
            "amarillo", "banana", "cielo", "delfin", "elefante",
            "fuego", "guitarra", "helicoptero", "isla", "jirafa",
            "kiwi", "leon", "montana", "nieve", "oceano",
            "paraguas", "queso", "rana", "sol", "tigre",
            "uva", "viento", "xilofono", "yogur", "zapato",
            "abrazo", "burbuja", "cascada", "diamante", "ensalada",
            "flor", "globo", "hamburguesa", "iguana", "jardin",
            "koala", "luz", "melodia", "nube", "orquidea",
            "piano", "quimica", "rio", "silla", "tren",
            "unicornio", "velero", "waffle", "xenon", "yoga",
            "zoologico", "agil", "bello", "calido", "divertido",
            "energia", "fresco", "grande", "habil", "inteligente",
            "joven", "luminoso", "magico", "noble", "optimista",
            "poderoso", "rapido", "sereno", "tierno", "unico",
            "valiente", "wisdom", "xenial", "yesterday", "zen"
    );

    /** Dos palabras y "eco": nunca más largo que la columna. */
    public static String generateAlias() {
        String alias;
        do {
            alias = randomWord() + "." + randomWord() + ".eco";
        } while (alias.length() > MAX_ALIAS_LENGTH);
        return alias;
    }

    private static String randomWord() {
        return palabras.get(RANDOM.nextInt(palabras.size()));
    }
}
