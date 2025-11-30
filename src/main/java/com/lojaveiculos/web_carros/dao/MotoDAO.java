package com.lojaveiculos.web_carros.dao;

import com.lojaveiculos.web_carros.connection.Conexao;
import com.lojaveiculos.web_carros.model.MotoModel;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;

public class MotoDAO {

    public void salvar(MotoModel moto) {
        String sql = "INSERT INTO motos (marca, modelo, ano, valor, cor, km, vendido, cilindradas, altura) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, moto.getMarca());
            stmt.setString(2, moto.getModelo());
            stmt.setInt(3, moto.getAno());
            stmt.setDouble(4, moto.getValor());
            stmt.setString(5, moto.getCor());
            stmt.setInt(6, moto.getKm());
            stmt.setBoolean(7, false); // Ao criar, sempre começa como NÃO VENDIDO
            stmt.setInt(8, moto.getCilindradas());
            stmt.setFloat(9, moto.getAltura());

            stmt.execute();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void atualizar(MotoModel moto) {
        String sql = "UPDATE motos SET marca=?, modelo=?, ano=?, valor=?, cor=?, km=?, cilindradas=?, altura=? WHERE id=?";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, moto.getMarca());
            stmt.setString(2, moto.getModelo());
            stmt.setInt(3, moto.getAno());
            stmt.setDouble(4, moto.getValor());
            stmt.setString(5, moto.getCor());
            stmt.setInt(6, moto.getKm());
            stmt.setInt(7, moto.getCilindradas());
            stmt.setFloat(8, moto.getAltura());
            stmt.setInt(9, moto.getId());

            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void deletar(int id) {
        String sql = "DELETE FROM motos WHERE id = ?";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            stmt.execute();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private MotoModel mapearResultSet(ResultSet rs) throws Exception {
        MotoModel m = new MotoModel();
        m.setId(rs.getInt("id"));
        m.setMarca(rs.getString("marca"));
        m.setModelo(rs.getString("modelo"));
        m.setAno(rs.getInt("ano"));
        m.setValor(rs.getDouble("valor"));
        m.setCor(rs.getString("cor"));
        m.setKm(rs.getInt("km"));
        m.setVendido(rs.getBoolean("vendido"));
        m.setCilindradas(rs.getInt("cilindradas"));
        m.setAltura(rs.getFloat("altura"));
        return m;
    }

    private List<MotoModel> buscarComQuery(String sql) {
        List<MotoModel> lista = new ArrayList<>();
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

    public List<MotoModel> listarTodos() {
        return buscarComQuery("SELECT * FROM motos WHERE vendido = false");
    }

    public List<MotoModel> listarPorUsuario(int idUsuario) {
        return buscarComQuery("SELECT * FROM motos WHERE id_usuario_reserva = " + idUsuario);
    }

    public MotoModel buscarPorId(int id) {
        List<MotoModel> lista = buscarComQuery("SELECT * FROM motos WHERE id = " + id);
        if (lista.isEmpty()) {
            return null;
        }
        return lista.get(0);
    }

    public List<MotoModel> buscarEstoque(String termo) {
        String sql = "SELECT * FROM motos WHERE (marca LIKE ? OR modelo LIKE ? OR cor LIKE ?) AND vendido = false";
        List<MotoModel> lista = new ArrayList<>();

        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            // O "%" permite buscar pedaços da palavra (ex: "Toy" acha "Toyota")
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

    public void reservar(int idmoto, int idUsuario) {
        String sql = "UPDATE motos SET vendido = true, id_usuario_reserva = ? WHERE id = ?";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, idUsuario);
            stmt.setInt(2, idmoto);
            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public void cancelarReserva(int idmoto) {
        String sql = "UPDATE motos SET vendido = false, id_usuario_reserva = NULL WHERE id = ?";
        try (Connection conn = Conexao.conectar();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, idmoto);
            stmt.executeUpdate();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

}