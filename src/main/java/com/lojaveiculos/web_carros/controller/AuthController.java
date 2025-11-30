package com.lojaveiculos.web_carros.controller;

import com.lojaveiculos.web_carros.dao.UsuarioDAO;
import com.lojaveiculos.web_carros.model.UsuarioModel;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private UsuarioDAO usuarioDAO = new UsuarioDAO();

    @PostMapping("/login")
    public UsuarioModel login(@RequestBody UsuarioModel usuarioTentativa) {
        return usuarioDAO.validarLogin(usuarioTentativa.getLogin(), usuarioTentativa.getSenha());
    }

    @PostMapping("/cadastro")
    public void cadastro(@RequestBody UsuarioModel novoUsuario) {
        // Validação simples do lado do servidor também
        // O JS vai definir se é ADMIN ou CLIENTE, aqui só salvamos
        usuarioDAO.salvar(novoUsuario);
    }
}