package com.prem.fitnessbudget.profile.exception;

public class UserProfileNotFoundException extends RuntimeException{

    public UserProfileNotFoundException(String message){
        super(message);
    }
}
