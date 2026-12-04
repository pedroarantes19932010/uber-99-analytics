# Uber + 99 no Power BI

Importe [planejado-realizado-demonstracao.csv](data/planejado-realizado-demonstracao.csv) ou use **Exportar semana para Power BI** no planejador.

No Power Query, escolha vírgula como delimitador, use **Inglês (Estados Unidos)** para converter os campos numéricos com ponto decimal e importe `inicio` como data/hora com fuso. Para gráficos por dia, converta para o horário de São Paulo antes de extrair a data. Preserve os valores em branco e nomeie a tabela `Turnos`.

Cada linha corresponde a um turno marcado ou a um registro realizado sem vínculo. Um turno pode ter registros de mais de um aplicativo. O resultado operacional da exportação usa a distância do turno e os custos por quilômetro configurados no painel.

## Medidas DAX

Crie cada medida separadamente. Se o editor estiver configurado para separadores localizados, use ponto e vírgula onde houver vírgula nas fórmulas.

```dax
Horas previstas = SUM(Turnos[horas_previstas])

Horas realizadas = SUM(Turnos[horas_realizadas])

Resultado previsto = SUM(Turnos[resultado_previsto])

Resultado realizado = SUM(Turnos[resultado_realizado])

Diferença em turnos comparáveis = SUM(Turnos[diferenca])

Resultado realizado por hora = DIVIDE([Resultado realizado], [Horas realizadas])
```

Use cartões para horas e resultado de cada cenário, barras por data para previsto versus realizado e uma tabela para conferir os turnos vinculados. O indicador de diferença soma somente as linhas com os dois valores disponíveis.
