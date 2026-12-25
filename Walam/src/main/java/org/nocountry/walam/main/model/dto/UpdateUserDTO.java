package org.nocountry.walam.main.model.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.nocountry.walam.main.model.entity.enums.Country;

import java.time.LocalDate;

public record UpdateUserDTO(
        @NotNull(message = "Ingresá tu nombre.")
        @Size(min = 2, max = 25, message = "Usá entre 2 y 25 caracteres.")
        String firstName,

        @NotNull(message = "Ingresá tu apellido.")
        @Size(min = 2, max = 20, message = "Usá entre 2 y 20 caracteres.")
        String lastName,

        @NotNull(message = "Ingresá tu documento.")
        @Pattern(regexp = "\\d{6,15}", message = "Escribí el documento solo con números, entre 6 y 15.")
        String noIdentidad,

        @NotNull(message = "Ingresá tu teléfono.")
        @Pattern(regexp = "\\d{6,12}", message = "Escribí el teléfono solo con números, entre 6 y 12.")
        String phone,

        @NotNull(message = "Ingresá tu fecha de nacimiento.")
        @Past(message = "La fecha de nacimiento tiene que ser anterior a hoy.")
        LocalDate birthday,

        @NotNull(message = "Elegí tu país.")
        Country country) {
}
