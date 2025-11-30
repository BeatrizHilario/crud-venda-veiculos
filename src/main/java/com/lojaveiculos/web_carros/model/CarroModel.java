package com.lojaveiculos.web_carros.model;

public class CarroModel extends VeiculoModel {

    private int numeroPortas;
    private String combustivel;

    public CarroModel(){
        super();
    }

    public CarroModel(String marca, String modelo, int ano, double valor, String cor, int km, int numeroPortas, String combustivel) {
      super(marca, modelo, ano, valor, cor, km);
      this.numeroPortas = numeroPortas;
      this.combustivel = combustivel;
    }

    public int getNumeroPortas() {
        return numeroPortas;
    }

    public void setNumeroPortas(int numeroPortas) {
        this.numeroPortas = numeroPortas;
    }

    public String getCombustivel() {
        return combustivel;
    }

    public void setCombustivel(String combustivel) {
        this.combustivel = combustivel;
    }
}
