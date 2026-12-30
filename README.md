# Modelo2

Página estática de uma clínica odontológica fictícia. Abra o `index.html` ou publique a pasta inteira em um serviço de hospedagem estática. Cada modelo funciona de forma independente.

## Personalização

- Atualize o nome, a descrição, os tratamentos e as especialidades dos profissionais em `index.html`.
- Substitua os arquivos de `assets/imagens` pelas fotos da clínica e da equipe. Se usar outros nomes ou proporções, ajuste os caminhos, as dimensões e as descrições das imagens no HTML.
- Os comparativos atuais são simulações em modelos odontológicos. Atualize as legendas e a indicação de simulação conforme as imagens que usar.
- Na seção `#localizacao`, atualize o endereço e os atributos `data-latitude`, `data-longitude` e `data-marker` de `#mapa`. Atualize também o link `#direcoes`. Na demonstração, o Museu do Café de Santos é o ponto de referência do mapa.
- Em `clinica.js`, preencha `whatsapp` com o número em formato internacional e `email` com o e-mail. Ao configurar o WhatsApp, os botões de avaliação passam a abrir a conversa com uma mensagem pronta. Os botões dos tratamentos incluem a área escolhida.
- Em `clinica.js`, informe `googleProfileUrl` para habilitar o botão para o perfil da clínica. Em `googleReviews`, adicione apenas avaliações reais disponibilizadas para uso, no formato `{ author, rating, text, url }`. Use uma nota inteira de 1 a 5 e, quando possível, inclua o link direto para a avaliação. A lista não importa nem atualiza avaliações automaticamente.
- Os itens de `demoReviews` são identificados como fictícios. Eles deixam de aparecer quando você configura um canal de contato, o perfil no Google ou avaliações reais.
- Atualize o rodapé e a identificação profissional da clínica antes de publicar a versão final.

O mapa interativo usa MapLibre e OpenFreeMap. As fotos de demonstração foram geradas para estes modelos e retratam ambientes, profissionais e casos inteiramente fictícios.
