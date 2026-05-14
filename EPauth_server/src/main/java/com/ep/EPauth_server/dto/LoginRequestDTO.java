package com.ep.EPauth_server.dto;

public class LoginRequestDTO {

    private String phoneOrEmail;
    private String password;

    public LoginRequestDTO() {}

	public String getPhoneOrEmail() {
		return phoneOrEmail;
	}

	public void setPhoneOrEmail(String phoneOrEmail) {
		this.phoneOrEmail = phoneOrEmail;
	}

	public String getPassword() {
		return password;
	}

	public void setPassword(String password) {
		this.password = password;
	}

}