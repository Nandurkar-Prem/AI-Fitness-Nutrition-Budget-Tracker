
package com.prem.fitnessbudget.auth.service;

import com.prem.fitnessbudget.user.entity.User;

public record RotatedRefreshToken(
        User user,
        String rawToken
) {
}
