package com.lojaveiculos.web_carros.model;

public class MotoModel extends VeiculoModel {

    private int cilindradas;
    private float altura;

    public MotoModel(){
        super();
    }

    public MotoModel(String marca, String modelo, int ano, double valor, String cor, int km, int cilindradas, float altura){
       super(marca, modelo, ano, valor, cor, km);
       this.cilindradas = cilindradas;
       this.altura = altura;
    }

    public int getCilindradas() {
        return cilindradas;
    }

    public void setCilindradas(int cilindradas) {
        this.cilindradas = cilindradas;
    }

    public float getAltura() {
        return altura;
    }

    public void setAltura(float altura) {
        this.altura = altura;
    }
}
