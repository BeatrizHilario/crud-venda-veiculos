package com.lojaveiculos.web_carros.controller;

import com.lojaveiculos.web_carros.dao.CarroDAO;
import com.lojaveiculos.web_carros.dao.MotoDAO;
import com.lojaveiculos.web_carros.model.CarroModel;
import com.lojaveiculos.web_carros.model.MotoModel;
import com.lojaveiculos.web_carros.model.VeiculoModel;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class SistemaController {

    private CarroDAO carroDAO = new CarroDAO();
    private MotoDAO motoDAO = new MotoDAO();

    // LISTAR DISPONÍVEIS
    @GetMapping("/veiculos")
    public List<VeiculoModel> listarTodos() {
        List<VeiculoModel> lista = new ArrayList<>();
        lista.addAll(carroDAO.listarTodos());
        lista.addAll(motoDAO.listarTodos());
        return lista;
    }

    // LISTAR MINHAS RESERVAS
    @GetMapping("/minhas-reservas/{idUsuario}")
    public List<VeiculoModel> listarReservas(@PathVariable int idUsuario) {
        List<VeiculoModel> lista = new ArrayList<>();
        lista.addAll(carroDAO.listarPorUsuario(idUsuario));
        lista.addAll(motoDAO.listarPorUsuario(idUsuario));
        return lista;
    }

    // DETALHES
    @GetMapping("/veiculos/{tipo}/{id}")
    public Map<String, Object> buscarDetalhes(@PathVariable String tipo, @PathVariable int id) {
        Map<String, Object> resposta = new HashMap<>();
        if (tipo.equals("carro")) {
            resposta.put("veiculo", carroDAO.buscarPorId(id));
        } else {
            resposta.put("veiculo", motoDAO.buscarPorId(id));
        }
        return resposta;
    }

    // RESERVAR
    @PostMapping("/reservar/{tipo}/{id}/{idUsuario}")
    public void reservarVeiculo(@PathVariable String tipo, @PathVariable int id, @PathVariable int idUsuario) {
        if (tipo.equals("carro")) carroDAO.reservar(id, idUsuario);
        else motoDAO.reservar(id, idUsuario);
    }

    // CANCELAR RESERVA
    @PostMapping("/cancelar/{tipo}/{id}")
    public void cancelarReserva(@PathVariable String tipo, @PathVariable int id) {
        if (tipo.equals("carro")) carroDAO.cancelarReserva(id);
        else motoDAO.cancelarReserva(id);
    }

    @GetMapping("/estoque/consultar")
    public List<VeiculoModel> consultarEstoqueAdmin(@RequestParam String tipo, @RequestParam String termo) {
        List<VeiculoModel> resultado = new ArrayList<>();
        if (tipo.equals("carro")) {
            resultado.addAll(carroDAO.buscarEstoque(termo));
        } else {
            resultado.addAll(motoDAO.buscarEstoque(termo));
        }
        return resultado;
    }

    // CRUD PADRÃO
    @PostMapping("/carros") public void salvarCarro(@RequestBody CarroModel c) { carroDAO.salvar(c); }
    @PostMapping("/motos") public void salvarMoto(@RequestBody MotoModel m) { motoDAO.salvar(m); }
    @PutMapping("/carros/{id}") public void atualizarCarro(@PathVariable int id, @RequestBody CarroModel c) { c.setId(id); carroDAO.atualizar(c); }
    @PutMapping("/motos/{id}") public void atualizarMoto(@PathVariable int id, @RequestBody MotoModel m) { m.setId(id); motoDAO.atualizar(m); }
    @DeleteMapping("/carros/{id}") public void deletarCarro(@PathVariable int id) { carroDAO.deletar(id); }
    @DeleteMapping("/motos/{id}") public void deletarMoto(@PathVariable int id) { motoDAO.deletar(id); }
}