
package com.prem.fitnessbudget.security;

import java.util.Collection;
import java.util.List;
import java.util.Objects;

import lombok.Getter;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.prem.fitnessbudget.user.entity.Role;
import com.prem.fitnessbudget.user.entity.User;

@Getter
public class NutriBudgetUserPrincipal implements UserDetails {

    private final Long userId;
    private final String name;
    private final String email;
    private final String password;
    private final Role role;

    public NutriBudgetUserPrincipal(User user) {

        this.userId = Objects.requireNonNull(user.getId());
        this.name = user.getName();
        this.email = user.getEmail();
        this.password = user.getPassword();
        this.role = Objects.requireNonNull(user.getRole());
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {

        return List.of(
                new SimpleGrantedAuthority("ROLE_" + role.name())
        );
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
