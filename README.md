# Uber + 99 Analytics

Painel de BI para investigar quais plataformas, horários e períodos deixam mais resultado operacional por hora de trabalho. Projeto de portfólio de Pedro Arantes.

## Como abrir

Baixe o repositório e abra `index.html` no navegador. O painel carrega 90 turnos simulados e funciona sem instalação.

- Compare Uber e 99 por plataforma, turno e mês.
- Defina uma meta de resultado por hora e veja quanto faltou ou sobrou no período selecionado.
- Explore o mapa de calor por dia da semana e turno. Cada célula mostra o resultado por hora e quantos turnos entraram no cálculo.
- Simule preço da gasolina, consumo e reserva por quilômetro. Para o cenário, os custos registrados dão lugar a combustível e manutenção estimados. O painel mostra a receita total necessária para bater a meta do recorte.
- Confira receita, custos, horas online, resultado por hora e por quilômetro.
- Baixe a base simulada ou exporte o recorte para analisar no Excel, SQL ou Power BI.

## Planejador de turnos

Abra [planejador.html](planejador.html) pelo painel. A demonstração usa uma semana fictícia. Para analisar uma semana do Google Agenda, baixe o modelo na página e prepare um CSV local com o cabeçalho `inicio,fim,tipo`, horários ISO 8601 com fuso e os tipos `turno`, `compromisso`, `descanso` e `ocupado`. Inclua a manhã do dia seguinte ao fim da semana para avaliar turnos que terminam tarde. Títulos e descrições são dispensáveis. O importador aceita vírgula ou ponto e vírgula e abre na segunda-feira da semana do primeiro turno. O botão **Baixar janelas disponíveis (CSV)** exporta o recorte analisado, com horários em UTC, duração e projeção em reais.

O planejador subtrai compromissos sobrepostos e reserva um intervalo configurável antes do primeiro compromisso até 10h do dia seguinte. Use o campo de receita por hora e os parâmetros da Factor 150 para estimar o resultado operacional das horas disponíveis. A projeção usa premissas editáveis e o CSV pessoal é processado no navegador.

### Demonstração e Power BI

Abra `planejador.html` no navegador para testar uma agenda fictícia com turnos previstos e realizados. A seção de remanejamento procura janelas de 30 minutos ou mais até 02h, a partir de um horário configurável (17h por padrão), descontando eventos, turnos marcados e o intervalo escolhido antes do primeiro compromisso. Ela para ao atingir as horas que faltam ou ao esgotar as janelas. As sugestões ficam no painel.

Na projeção, o histórico agrupa os turnos pelo dia e pela faixa do horário de início. Com dois ou mais registros no mesmo grupo, o planejador usa o melhor resultado por hora observado entre os aplicativos elegíveis. Nos demais horários, usa os parâmetros de repasse e distância. Cada grupo pondera o resultado pelas horas online e usa somente registros iniciados antes da semana analisada.

O importador exige datas de calendário válidas e horários de `00:00` a `23:59` com fuso explícito; use `00:00` do dia seguinte no lugar de `24:00`. Se turnos planejados se sobrepõem, o comparativo conta o intervalo planejado uma única vez e aceita o vínculo pelo início de qualquer turno que compõe o intervalo.

O botão **Baixar modelo de turnos** fornece as colunas a preencher. Informe valores decimais com ponto e use a coluna `turno_planejado` para vincular o realizado ao início que aparece na agenda. O realizado desconta a distância informada pelo mesmo custo por km usado na projeção. A exportação conserva células vazias quando falta o previsto ou o realizado.

- [CSV demonstrativo de previsto e realizado](data/planejado-realizado-demonstracao.csv)
- [Guia de importação e medidas DAX](power-bi.md)

## Cenário inicial da Factor 150

O simulador usa 38,4375 km/L (615 km por 16 L), gasolina a R$ 6,65/L e uma reserva de R$ 0,042786/km para relação, pneus e óleo. Os valores são editáveis e a composição da reserva está no painel. Esses parâmetros são estimativas de operação e os turnos da demonstração continuam sintéticos.

## Dados e metodologia

[Base simulada](data/turnos-demonstracao.csv) · [Modelo de importação](data/turnos-modelo.csv)

Cada linha representa um turno atribuído a um aplicativo. A receita corresponde às corridas, enquanto combustível e outros custos são registrados separadamente. Resultado operacional é receita menos esses custos. Resultado por hora é a divisão do resultado total pelas horas totais. Essa razão pondera corretamente turnos de durações diferentes.

A base demonstrativa é sintética e os resultados servem para verificar o painel. Para usar dados reais, adapte os extratos à estrutura CSV do modelo e complemente horas, quilômetros e custos com os registros do motorista. Se houver uso simultâneo dos dois aplicativos, distribua horas e quilômetros para evitar dupla contagem. Use a data de início para turnos que atravessam a meia-noite.

Os arquivos importados são processados localmente pelo navegador durante a sessão. Guarde os extratos originais e as bases pessoais fora do repositório público.

## English summary

An offline-first dashboard for comparing Uber and 99 driving shifts using revenue, operating costs and online hours. The demo uses synthetic data, supports CSV import and export, and lets users evaluate a custom hourly earnings target.

## Testes do planejador

Com Node.js 20 ou mais recente, execute `node --test tests/planejador.test.cjs`. Os testes exercitam a demonstração, os importadores e a exportação de CSV pelo script da página, com uma interface simulada.
