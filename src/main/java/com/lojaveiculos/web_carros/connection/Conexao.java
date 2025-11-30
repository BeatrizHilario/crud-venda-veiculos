package com.lojaveiculos.web_carros.connection;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class Conexao {

    // ATENÇÃO: Confirme se a senha deste PC novo é "1234" ou vazia
    private static final String URL = "jdbc:mysql://localhost:3306/loja_veiculos";
    private static final String USUARIO = "root";
    private static final String SENHA = "1234";

    public static Connection conectar() {
        try {
            return DriverManager.getConnection(URL, USUARIO, SENHA);
        } catch (SQLException e) {
            System.out.println("Erro ao conectar: " + e.getMessage());
            return null;
        }
    }
}