package com.lojaveiculos.web_carros.dao;

import com.lojaveiculos.web_carros.connection.Conexao;
import com.lojaveiculos.web_carros.model.CarroModel;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

public class CarroDAO {

    public void salvar(CarroModel carro) {
        String sql = "INSERT INTO carros (marca, modelo, ano, valor, cor, km, vendido, numero_portas, combustivel) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, carro.getMarca());
            stmt.setString(2, carro.getModelo());
            stmt.setInt(3, carro.getAno());
            stmt.setDouble(4, carro.getValor());
            stmt.setString(5, carro.getCor());
            stmt.setInt(6, carro.getKm());
            stmt.setBoolean(7, false); // Ao criar, sempre começa como NÃO VENDIDO
            stmt.setInt(8, carro.getNumeroPortas());
            stmt.setString(9, carro.getCombustivel());

            stmt.execute();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void atualizar(CarroModel carro) {
        String sql = "UPDATE carros SET marca=?, modelo=?, ano=?, valor=?, cor=?, km=?, numero_portas=?, combustivel=? WHERE id=?";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, carro.getMarca());
            stmt.setString(2, carro.getModelo());
            stmt.setInt(3, carro.getAno());
            stmt.setDouble(4, carro.getValor());
            stmt.setString(5, carro.getCor());
            stmt.setInt(6, carro.getKm());
            stmt.setInt(7, carro.getNumeroPortas());
            stmt.setString(8, carro.getCombustivel());
            stmt.setInt(9, carro.getId());

            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void deletar(int id) {
        String sql = "DELETE FROM carros WHERE id = ?";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            stmt.execute();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private CarroModel mapearResultSet(ResultSet rs) throws Exception {
        CarroModel c = new CarroModel();
        c.setId(rs.getInt("id"));
        c.setMarca(rs.getString("marca"));
        c.setModelo(rs.getString("modelo"));
        c.setAno(rs.getInt("ano"));
        c.setValor(rs.getDouble("valor"));
        c.setCor(rs.getString("cor"));
        c.setKm(rs.getInt("km"));
        c.setVendido(rs.getBoolean("vendido"));
        c.setNumeroPortas(rs.getInt("numero_portas"));
        c.setCombustivel(rs.getString("combustivel"));
        return c;
    }

    private List<CarroModel> buscarComQuery(String sql) {
        List<CarroModel> lista = new ArrayList<>();
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                lista.add(mapearResultSet(rs));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return lista;
    }

    public List<CarroModel> listarTodos() {
        return buscarComQuery("SELECT * FROM carros WHERE vendido = false");
    }

    public List<CarroModel> listarPorUsuario(int idUsuario) {
        return buscarComQuery("SELECT * FROM carros WHERE id_usuario_reserva = " + idUsuario);
    }

    public CarroModel buscarPorId(int id) {
        List<CarroModel> lista = buscarComQuery("SELECT * FROM carros WHERE id = " + id);
        if (lista.isEmpty()) {
            return null;
        }
        return lista.get(0);
    }

    public List<CarroModel> buscarEstoque(String termo) {
        String sql = "SELECT * FROM carros WHERE (marca LIKE ? OR modelo LIKE ? OR cor LIKE ?) AND vendido = false";
        List<CarroModel> lista = new ArrayList<>();

        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            String busca = "%" + termo + "%";
            stmt.setString(1, busca);
            stmt.setString(2, busca);
            stmt.setString(3, busca);

            ResultSet rs = stmt.executeQuery();
            while (rs.next()) {
                lista.add(mapearResultSet(rs));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return lista;
    }

    public void reservar(int idCarro, int idUsuario) {
        String sql = "UPDATE carros SET vendido = true, id_usuario_reserva = ? WHERE id = ?";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, idUsuario);
            stmt.setInt(2, idCarro);
            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void cancelarReserva(int idCarro) {
        String sql = "UPDATE carros SET vendido = false, id_usuario_reserva = NULL WHERE id = ?";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, idCarro);
            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

}