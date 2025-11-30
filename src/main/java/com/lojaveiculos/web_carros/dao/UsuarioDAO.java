package com.lojaveiculos.web_carros.dao;

import com.lojaveiculos.web_carros.connection.Conexao;
import com.lojaveiculos.web_carros.model.UsuarioModel;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

public class UsuarioDAO {

    public void salvar(UsuarioModel u) {
        String sql = "INSERT INTO usuarios (login, senha, tipo) VALUES (?, ?, ?)";

        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, u.getLogin());
            stmt.setString(2, u.getSenha());
            stmt.setString(3, u.getTipo());
            stmt.execute();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public UsuarioModel validarLogin(String login, String senha) {
        String sql = "SELECT * FROM usuarios WHERE login = ? AND senha = ?";

        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, login);
            stmt.setString(2, senha);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                UsuarioModel u = new UsuarioModel();
                u.setId(rs.getInt("id"));
                u.setLogin(rs.getString("login"));
                u.setSenha(rs.getString("senha"));
                u.setTipo(rs.getString("tipo"));

                return u;
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return null;
    }
}
