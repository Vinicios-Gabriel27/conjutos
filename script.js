let conjuntoA = [];
let conjuntoB = [];
let conjuntoC = [];
let conjuntoD = [];
let numeros = [];
let operacao = 'uniao';
let pontos = 0;
let nivel = 1;
let tempo = 60;
let tempoInicial = 60;
let acertos = 0;
let tentativas = 0;
let numeroArrastando = null;
let particulas = [];
let sons = {};
let gameState = 'jogando';
let somAtivo = true;
let dicasUsadas = 0;
let streakAcertos = 0;
let melhorPontuacao = localStorage.getItem('melhorPontuacao') || 0;
let usuario = JSON.parse(localStorage.getItem('usuario')) || null;
let avatarSelecionado = '🚀';
let ranking = JSON.parse(localStorage.getItem('ranking')) || [];

function setup() {
  let canvas = createCanvas(900, 600);
  canvas.parent(document.body);
  canvas.style('display', 'block');
  canvas.style('margin', '0 auto');
  
  inicializarSons();
  
  if (!usuario) {
    document.getElementById('loginModal').classList.add('show');
  } else {
    if (!localStorage.getItem('tutorialVisto')) {
      document.getElementById('tutorial').classList.remove('hidden');
    }
    atualizarPerfilInterface();
  }
  
  novaRodada();
  
  setInterval(() => {
    if (gameState === 'jogando' && tempo > 0) {
      tempo -= 0.1;
      document.getElementById('tempo').textContent = Math.ceil(tempo);
      
      if (tempo <= 0) {
        gameOver();
      }
    }
  }, 100);
}

function draw() {
  background(20, 25, 40);
  
  desenhaParticulas();
  desenhaConjuntos();
  desenhaAreaResultado();
  desenhaNumeros();
  desenhaInterface();
  desenhaEfeitos();
  atualizarBotaoVerificar();
}

function desenhaConjuntos() {
  let config = getDificuldadeConfig(nivel);
  
  if (config.numConjuntos === 2) {
    desenhaConjunto(width * 0.3, height * 0.4, 100, conjuntoA, 'A', color(255, 100, 100, 120));
    desenhaConjunto(width * 0.7, height * 0.4, 100, conjuntoB, 'B', color(100, 100, 255, 120));
  } else if (config.numConjuntos === 3) {
    desenhaConjunto(width * 0.25, height * 0.35, 80, conjuntoA, 'A', color(255, 100, 100, 120));
    desenhaConjunto(width * 0.75, height * 0.35, 80, conjuntoB, 'B', color(100, 100, 255, 120));
    desenhaConjunto(width * 0.5, height * 0.6, 80, conjuntoC, 'C', color(100, 255, 100, 120));
  } else if (config.numConjuntos === 4) {
    desenhaConjunto(width * 0.25, height * 0.3, 70, conjuntoA, 'A', color(255, 100, 100, 120));
    desenhaConjunto(width * 0.75, height * 0.3, 70, conjuntoB, 'B', color(100, 100, 255, 120));
    desenhaConjunto(width * 0.25, height * 0.6, 70, conjuntoC, 'C', color(100, 255, 100, 120));
    desenhaConjunto(width * 0.75, height * 0.6, 70, conjuntoD, 'D', color(255, 255, 100, 120));
  }
}

function desenhaConjunto(x, y, raio, conjunto, nome, cor) {
  fill(red(cor), green(cor), blue(cor), 8);
  noStroke();
  ellipse(x, y, (raio + 5) * 2);
  
  fill(cor);
  stroke(255, 150);
  strokeWeight(2);
  ellipse(x, y, raio * 2);
  
  fill(255);
  textAlign(CENTER);
  textSize(32);
  textStyle(BOLD);
  text(nome, x, y - raio - 30);
  
  textSize(20);
  for (let i = 0; i < conjunto.length; i++) {
    let angle = (i / conjunto.length) * TWO_PI - PI/2;
    let numX = x + cos(angle) * (raio * 0.6);
    let numY = y + sin(angle) * (raio * 0.6);
    
    fill(255, 255, 255, 220);
    stroke(0, 100);
    strokeWeight(2);
    ellipse(numX, numY, 30);
    
    fill(0);
    noStroke();
    textAlign(CENTER);
    text(conjunto[i], numX, numY + 5);
  }
}

function desenhaAreaResultado() {
  let resultado = calculaResultado();
  let x = width * 0.25;
  let y = height * 0.75;
  let w = width * 0.5;
  let h = height * 0.15;
  
  fill(100, 255, 100, 8);
  noStroke();
  rect(x - 3, y - 3, w + 6, h + 6, 15);
  
  fill(100, 255, 100, 30);
  stroke(255, 100);
  strokeWeight(1);
  rect(x, y, w, h, 10);
  
  fill(255);
  textAlign(CENTER);
  textSize(20);
  let operacaoTexto = operacao === 'uniao' ? 'A ∪ B' : 
                     operacao === 'intersecao' ? 'A ∩ B' : 'A - B';
  
  let config = getDificuldadeConfig(nivel);
  if (config.numConjuntos === 3) {
    operacaoTexto = operacao === 'uniao' ? 'A ∪ B ∪ C' : 
                   operacao === 'intersecao' ? 'A ∩ B ∩ C' : 'A - B - C';
  } else if (config.numConjuntos === 4) {
    operacaoTexto = operacao === 'uniao' ? 'A ∪ B ∪ C ∪ D' : 
                   operacao === 'intersecao' ? 'A ∩ B ∩ C ∩ D' : 'A - B - C - D';
  }
  
  // Ajusta o texto da operação baseado no número de conjuntos
  if (config.numConjuntos === 3) {
    if (operacao === 'uniao') operacaoTexto = 'A ∪ B ∪ C';
    else if (operacao === 'intersecao') operacaoTexto = 'A ∩ B ∩ C';
    else operacaoTexto = 'A - (B ∪ C)';
  } else if (config.numConjuntos === 4) {
    if (operacao === 'uniao') operacaoTexto = 'A ∪ B ∪ C ∪ D';
    else if (operacao === 'intersecao') operacaoTexto = 'A ∩ B ∩ C ∩ D';
    else operacaoTexto = 'A - (B ∪ C ∪ D)';
  }
  
  text(operacaoTexto + ' =', x + w/2, y + 25);
  
  textSize(18);
  text('Resultado: {' + resultado.join(', ') + '}', x + w/2, y + 50);
  
  fill(200, 255, 200, 15);
  rect(x + 20, y + 60, w - 40, 30, 5);
  textSize(16);
  text('Clique "Verificar" quando pronto', x + w/2, y + 80);
}

function desenhaNumeros() {
  let cols = Math.ceil(sqrt(numeros.length));
  let spacing = 50;
  let startX = width * 0.05;
  let startY = height * 0.65;
  
  fill(255, 255, 100, 200);
  stroke(0);
  strokeWeight(2);
  
  for (let i = 0; i < numeros.length; i++) {
    if (numeros[i] !== numeroArrastando) {
      let x = startX + (i % 10) * spacing;
      let y = startY + Math.floor(i / 10) * spacing;
      
      if (dist(mouseX, mouseY, x, y) < 25) {
        fill(255, 255, 150, 250);
        ellipse(x, y, 50);
      } else {
        fill(255, 255, 100, 200);
        ellipse(x, y, 45);
      }
      
      fill(0);
      noStroke();
      textAlign(CENTER);
      textSize(20);
      text(numeros[i], x, y + 8);
      fill(255, 255, 100, 200);
      stroke(0);
      strokeWeight(2);
    }
  }
  
  if (numeroArrastando !== null) {
    fill(255, 200, 100, 250);
    stroke(255);
    strokeWeight(3);
    ellipse(mouseX, mouseY, 50);
    fill(0);
    noStroke();
    textAlign(CENTER);
    textSize(20);
    text(numeroArrastando, mouseX, mouseY + 8);
  }
}

function desenhaInterface() {
  let barWidth = width * 0.3;
  let barHeight = 10;
  let barX = width - barWidth - 20;
  let barY = 20;
  
  fill(255, 50, 50, 100);
  rect(barX, barY, barWidth, barHeight, 5);
  
  let progress = tempo / tempoInicial;
  fill(progress > 0.3 ? color(100, 255, 100) : color(255, 100, 100));
  rect(barX, barY, barWidth * progress, barHeight, 5);
  
  fill(255);
  textAlign(LEFT);
  textSize(16);
  text('Melhor: ' + melhorPontuacao, 20, height - 100);
  text('Streak: ' + streakAcertos, 20, height - 80);
  text('Dicas: ' + (3 - dicasUsadas), 20, height - 60);
  
  let config = getDificuldadeConfig(nivel);
  fill(255, 215, 0);
  textSize(14);
  text('Dificuldade: ' + config.descricao, 20, height - 40);
  
  if (streakAcertos > 3) {
    fill(255, 215, 0);
    textAlign(CENTER);
    textSize(20);
    text('🔥 STREAK x' + streakAcertos + '!', width/2, 50);
  }
  
  let corDificuldade;
  if (nivel <= 2) corDificuldade = color(100, 255, 100);
  else if (nivel <= 5) corDificuldade = color(255, 255, 100);
  else if (nivel <= 8) corDificuldade = color(255, 150, 100);
  else corDificuldade = color(255, 100, 100);
  
  fill(corDificuldade);
  noStroke();
  ellipse(width - 30, height - 30, 20);
}

function desenhaParticulas() {
  for (let i = particulas.length - 1; i >= 0; i--) {
    let p = particulas[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vida--;
    p.alpha = map(p.vida, 0, 60, 0, 255);
    
    fill(p.cor.levels[0], p.cor.levels[1], p.cor.levels[2], p.alpha);
    noStroke();
    ellipse(p.x, p.y, p.tamanho);
    
    if (p.vida <= 0) {
      particulas.splice(i, 1);
    }
  }
}

function desenhaEfeitos() {
  for (let i = 0; i < 50; i++) {
    let x = (frameCount * 0.5 + i * 123) % width;
    let y = (i * 456) % height;
    fill(255, 255, 255, random(50, 150));
    noStroke();
    ellipse(x, y, random(1, 3));
  }
}

function calculaResultado() {
  let config = getDificuldadeConfig(nivel);
  
  if (config.numConjuntos === 2) {
    if (operacao === 'uniao') {
      return [...new Set([...conjuntoA, ...conjuntoB])].sort((a, b) => a - b);
    } else if (operacao === 'intersecao') {
      return conjuntoA.filter(x => conjuntoB.includes(x)).sort((a, b) => a - b);
    } else {
      return conjuntoA.filter(x => !conjuntoB.includes(x)).sort((a, b) => a - b);
    }
  } else if (config.numConjuntos === 3) {
    if (operacao === 'uniao') {
      return [...new Set([...conjuntoA, ...conjuntoB, ...conjuntoC])].sort((a, b) => a - b);
    } else if (operacao === 'intersecao') {
      return conjuntoA.filter(x => conjuntoB.includes(x) && conjuntoC.includes(x)).sort((a, b) => a - b);
    } else {
      // A - (B ∪ C): elementos de A que não estão na união de B e C
      let uniaoBC = [...new Set([...conjuntoB, ...conjuntoC])];
      return conjuntoA.filter(x => !uniaoBC.includes(x)).sort((a, b) => a - b);
    }
  } else if (config.numConjuntos === 4) {
    if (operacao === 'uniao') {
      return [...new Set([...conjuntoA, ...conjuntoB, ...conjuntoC, ...conjuntoD])].sort((a, b) => a - b);
    } else if (operacao === 'intersecao') {
      return conjuntoA.filter(x => conjuntoB.includes(x) && conjuntoC.includes(x) && conjuntoD.includes(x)).sort((a, b) => a - b);
    } else {
      // A - (B ∪ C ∪ D): elementos de A que não estão na união de B, C e D
      let uniaoBCD = [...new Set([...conjuntoB, ...conjuntoC, ...conjuntoD])];
      return conjuntoA.filter(x => !uniaoBCD.includes(x)).sort((a, b) => a - b);
    }
  }
  return [];
}

function getDificuldadeConfig(nivel) {
  if (nivel <= 2) {
    return {
      maxNumero: 6,
      repeticoes: 1,
      chanceRepeticao: 0.6,
      numerosNegativos: false,
      numerosDecimais: false,
      tempoBase: 60,
      numConjuntos: 2,
      descricao: 'Fácil - 2 conjuntos (A, B)'
    };
  } else if (nivel <= 5) {
    return {
      maxNumero: 8,
      repeticoes: 2,
      chanceRepeticao: 0.7,
      numerosNegativos: false,
      numerosDecimais: false,
      tempoBase: 50,
      numConjuntos: 2,
      descricao: 'Médio - 2 conjuntos, mais números'
    };
  } else if (nivel <= 8) {
    return {
      maxNumero: 10,
      repeticoes: 2,
      chanceRepeticao: 0.8,
      numerosNegativos: true,
      numerosDecimais: false,
      tempoBase: 45,
      numConjuntos: 3,
      descricao: 'Difícil - 3 conjuntos (A, B, C)'
    };
  } else {
    return {
      maxNumero: 12,
      repeticoes: 3,
      chanceRepeticao: 0.9,
      numerosNegativos: true,
      numerosDecimais: true,
      tempoBase: 40,
      numConjuntos: 4,
      descricao: 'Expert - 4 conjuntos (A, B, C, D)'
    };
  }
}

function novaRodada() {
  if (gameState === 'gameOver') {
    pontos = 0;
    nivel = 1;
    tempo = 60;
    tempoInicial = 60;
    acertos = 0;
    tentativas = 0;
    streakAcertos = 0;
    dicasUsadas = 0;
    atualizarInterface();
  }
  
  conjuntoA = [];
  conjuntoB = [];
  conjuntoC = [];
  conjuntoD = [];
  numeros = [];
  
  let config = getDificuldadeConfig(nivel);
  
  for (let i = 1; i <= config.maxNumero; i++) {
    numeros.push(i);
    
    for (let rep = 0; rep < config.repeticoes; rep++) {
      if (Math.random() < config.chanceRepeticao) {
        numeros.push(i);
      }
    }
  }
  
  if (config.numerosNegativos) {
    for (let i = -3; i <= -1; i++) {
      numeros.push(i);
      if (Math.random() < 0.3) numeros.push(i);
    }
  }
  
  if (config.numerosDecimais) {
    let decimais = [0.5, 1.5, 2.5];
    decimais.forEach(dec => {
      if (Math.random() < 0.4) numeros.push(dec);
    });
  }
  
  for (let i = numeros.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [numeros[i], numeros[j]] = [numeros[j], numeros[i]];
  }
  
  gameState = 'jogando';
  
  let operacoes = ['uniao', 'intersecao', 'diferenca'];
  operacao = operacoes[Math.floor(Math.random() * operacoes.length)];
  atualizarOperacaoInterface();
}

function mousePressed() {
  if (gameState === 'gameOver') {
    mostrarFeedback('Jogo acabou! Clique em "Nova Rodada" para reiniciar', false);
    return;
  }
  if (gameState !== 'jogando') return;
  
  let spacing = 50;
  let startX = width * 0.05;
  let startY = height * 0.65;
  
  for (let i = 0; i < numeros.length; i++) {
    let x = startX + (i % 10) * spacing;
    let y = startY + Math.floor(i / 10) * spacing;
    
    if (dist(mouseX, mouseY, x, y) < 25) {
      numeroArrastando = numeros[i];
      numeros.splice(i, 1);
      return;
    }
  }
  
  let config = getDificuldadeConfig(nivel);
  if (config.numConjuntos >= 2) {
    verificaRemocao(conjuntoA, width * 0.3, height * 0.4, 100);
    verificaRemocao(conjuntoB, width * 0.7, height * 0.4, 100);
  }
  if (config.numConjuntos >= 3) {
    verificaRemocao(conjuntoC, width * 0.5, height * 0.6, 80);
  }
  if (config.numConjuntos >= 4) {
    verificaRemocao(conjuntoD, width * 0.75, height * 0.6, 70);
  }
}

function verificaRemocao(conjunto, cx, cy, raio) {
  for (let i = 0; i < conjunto.length; i++) {
    let angle = (i / conjunto.length) * TWO_PI - PI/2;
    let numX = cx + cos(angle) * (raio * 0.6);
    let numY = cy + sin(angle) * (raio * 0.6);
    
    if (dist(mouseX, mouseY, numX, numY) < 20) {
      numeros.push(conjunto[i]);
      conjunto.splice(i, 1);
      return;
    }
  }
}

function mouseReleased() {
  if (gameState !== 'jogando') return;
  if (numeroArrastando !== null && gameState === 'jogando') {
    let config = getDificuldadeConfig(nivel);
    let colocado = false;
    
    if (config.numConjuntos >= 2) {
      if (dist(mouseX, mouseY, width * 0.3, height * 0.4) < 100) {
        conjuntoA.push(numeroArrastando);
        criarParticulas(width * 0.3, height * 0.4, color(255, 100, 100), 5);
        colocado = true;
      } else if (dist(mouseX, mouseY, width * 0.7, height * 0.4) < 100) {
        conjuntoB.push(numeroArrastando);
        criarParticulas(width * 0.7, height * 0.4, color(100, 100, 255), 5);
        colocado = true;
      }
    }
    
    if (config.numConjuntos >= 3 && !colocado) {
      if (dist(mouseX, mouseY, width * 0.5, height * 0.6) < 80) {
        conjuntoC.push(numeroArrastando);
        criarParticulas(width * 0.5, height * 0.6, color(100, 255, 100), 5);
        colocado = true;
      }
    }
    
    if (config.numConjuntos >= 4 && !colocado) {
      if (dist(mouseX, mouseY, width * 0.75, height * 0.6) < 70) {
        conjuntoD.push(numeroArrastando);
        criarParticulas(width * 0.75, height * 0.6, color(255, 255, 100), 5);
        colocado = true;
      }
    }
    
    if (!colocado) {
      numeros.push(numeroArrastando);
    }
    
    numeroArrastando = null;
  }
}

function verificarResposta() {
  if (gameState === 'gameOver') {
    mostrarFeedback('Jogo acabou! Clique em "Nova Rodada" para reiniciar', false);
    return;
  }
  
  if (numeros.length > 0) {
    mostrarFeedback('Você deve usar todos os números antes de verificar!', false);
    return;
  }
  
  let config = getDificuldadeConfig(nivel);
  let conjuntosVazios = 0;
  
  if (conjuntoA.length === 0) conjuntosVazios++;
  if (conjuntoB.length === 0) conjuntosVazios++;
  if (config.numConjuntos >= 3 && conjuntoC.length === 0) conjuntosVazios++;
  if (config.numConjuntos >= 4 && conjuntoD.length === 0) conjuntosVazios++;
  
  if (conjuntosVazios > 0) {
    mostrarFeedback('Todos os conjuntos devem ter pelo menos um número!', false);
    return;
  }
  
  document.getElementById('inputResposta').classList.add('show');
  document.getElementById('respostaInput').focus();
}

function confirmarResposta() {
  let respostaUsuario = document.getElementById('respostaInput').value.trim();
  
  if (!respostaUsuario) {
    mostrarFeedback('Digite uma resposta!', false);
    return;
  }
  
  let resultadoEsperado = calculaResultado();
  let respostaArray = respostaUsuario.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n)).sort((a, b) => a - b);
  
  tentativas++;
  
  let correto = JSON.stringify(resultadoEsperado) === JSON.stringify(respostaArray);
  
  if (correto) {
    acertos++;
    streakAcertos++;
    let tempoExtra = Math.max(5, 15 - nivel);
    tempo += tempoExtra;
    let pontosGanhos = nivel * 10 + (streakAcertos > 3 ? streakAcertos * 5 : 0);
    pontos += pontosGanhos;
    
    if (pontos > melhorPontuacao) {
      melhorPontuacao = pontos;
      localStorage.setItem('melhorPontuacao', melhorPontuacao);
      mostrarFeedback('🏆 NOVO RECORDE! ' + melhorPontuacao + ' pontos! +' + tempoExtra + 's', true);
    } else {
      criarParticulas(width/2, height/2, color(100, 255, 100), 20);
      let msg = '🎉 Correto! +' + pontosGanhos + ' pontos +' + tempoExtra + 's';
      if (streakAcertos > 3) msg += ' (Streak x' + streakAcertos + '!)';
      mostrarFeedback(msg, true);
    }
    
    if (acertos % 3 === 0) {
      nivel++;
      let config = getDificuldadeConfig(nivel);
      tempo = config.tempoBase;
      tempoInicial = tempo;
      mostrarFeedback('🆙 Nível ' + nivel + '! ' + config.descricao, true);
    }
  } else {
    streakAcertos = 0;
    criarParticulas(width/2, height/2, color(255, 100, 100), 15);
    mostrarFeedback('❌ Incorreto! Esperado: {' + resultadoEsperado.join(', ') + '}', false);
  }
  
  cancelarResposta();
  atualizarInterface();
  setTimeout(novaRodada, 2000);
}

function cancelarResposta() {
  document.getElementById('inputResposta').classList.remove('show');
  document.getElementById('respostaInput').value = '';
}

function atualizarBotaoVerificar() {
  let botaoVerificar = document.getElementById('verificar');
  let config = getDificuldadeConfig(nivel);
  
  if (numeros.length > 0) {
    botaoVerificar.style.opacity = '0.5';
    botaoVerificar.style.cursor = 'not-allowed';
    botaoVerificar.style.background = 'linear-gradient(45deg, #666, #444)';
    botaoVerificar.textContent = '⚠️ Use todos os números';
  } else {
    let conjuntosVazios = 0;
    if (conjuntoA.length === 0) conjuntosVazios++;
    if (conjuntoB.length === 0) conjuntosVazios++;
    if (config.numConjuntos >= 3 && conjuntoC.length === 0) conjuntosVazios++;
    if (config.numConjuntos >= 4 && conjuntoD.length === 0) conjuntosVazios++;
    
    if (conjuntosVazios > 0) {
      botaoVerificar.style.opacity = '0.5';
      botaoVerificar.style.cursor = 'not-allowed';
      botaoVerificar.style.background = 'linear-gradient(45deg, #666, #444)';
      botaoVerificar.textContent = '⚠️ Todos conjuntos precisam ter números';
    } else {
      botaoVerificar.style.opacity = '1';
      botaoVerificar.style.cursor = 'pointer';
      botaoVerificar.style.background = 'linear-gradient(45deg, #9C27B0, #7B1FA2)';
      botaoVerificar.textContent = '✓ Verificar';
    }
  }
}

function atualizarOperacaoInterface() {
  let operacaoTexto;
  let config = getDificuldadeConfig(nivel);
  
  if (operacao === 'uniao') {
    if (config.numConjuntos === 2) operacaoTexto = 'União (∪) - A, B';
    else if (config.numConjuntos === 3) operacaoTexto = 'União (∪) - A, B, C';
    else operacaoTexto = 'União (∪) - A, B, C, D';
  } else if (operacao === 'intersecao') {
    if (config.numConjuntos === 2) operacaoTexto = 'Interseção (∩) - A, B';
    else if (config.numConjuntos === 3) operacaoTexto = 'Interseção (∩) - A, B, C';
    else operacaoTexto = 'Interseção (∩) - A, B, C, D';
  } else {
    if (config.numConjuntos === 2) operacaoTexto = 'Diferença (-) - A menos B';
    else if (config.numConjuntos === 3) operacaoTexto = 'Diferença (-) - A menos (B∪C)';
    else operacaoTexto = 'Diferença (-) - A menos (B∪C∪D)';
  }
  
  document.getElementById('operacaoAtual').textContent = 'Operação: ' + operacaoTexto;
  
  let elemento = document.getElementById('operacaoAtual');
  elemento.style.animation = 'none';
  setTimeout(() => {
    elemento.style.animation = 'pulseOperation 2s ease-in-out infinite';
  }, 10);
}

function criarParticulas(x, y, cor, quantidade = 10) {
  for (let i = 0; i < quantidade; i++) {
    particulas.push({
      x: x + random(-20, 20),
      y: y + random(-20, 20),
      vx: random(-3, 3),
      vy: random(-3, 3),
      cor: cor,
      tamanho: random(5, 15),
      vida: 60,
      alpha: 255
    });
  }
}

function mostrarFeedback(texto, correto) {
  let feedback = document.getElementById('feedback');
  feedback.textContent = texto;
  feedback.className = 'feedback show ' + (correto ? 'correto' : 'incorreto');
  
  setTimeout(() => {
    feedback.className = 'feedback';
  }, 2000);
}

function atualizarInterface() {
  document.getElementById('nivel').textContent = nivel;
  document.getElementById('pontos').textContent = pontos;
  document.getElementById('tempo').textContent = Math.ceil(tempo);
}

function gameOver() {
  gameState = 'gameOver';
  salvarNoRanking();
  atualizarPerfilInterface();
  mostrarFeedback('⏰ Fim de Jogo! Pontuação: ' + pontos + ' - Clique "Nova Rodada" para jogar novamente', false);
}

function mostrarDica() {
  if (gameState === 'gameOver') {
    mostrarFeedback('Jogo acabou! Clique em "Nova Rodada" para reiniciar', false);
    return;
  }
  
  if (dicasUsadas >= 3) {
    mostrarFeedback('Você já usou todas as dicas!', false);
    return;
  }
  
  dicasUsadas++;
  let resultado = calculaResultado();
  let dica = '';
  let config = getDificuldadeConfig(nivel);
  
  if (operacao === 'uniao') {
    dica = 'União: todos os elementos de A OU B (sem repetir). Ex: {1,2,2} ∪ {2,3} = {1,2,3}';
  } else if (operacao === 'intersecao') {
    dica = 'Interseção: elementos que aparecem em A E B. Ex: {1,2,2} ∩ {2,3} = {2}';
  } else {
    let config = getDificuldadeConfig(nivel);
    if (config.numConjuntos === 2) {
      dica = 'Diferença: elementos de A que NÃO estão em B. Ex: {1,2,2} - {2,3} = {1}';
    } else if (config.numConjuntos === 3) {
      dica = 'Diferença: elementos de A que NÃO estão na união de B e C. Ex: A={1,2} B={2} C={3} → A-(B∪C)={1}';
    } else {
      dica = 'Diferença: elementos de A que NÃO estão na união de B, C e D';
    }
  }
  
  if (config.numerosNegativos) {
    dica += '\n⚠️ Atenção: Este nível inclui números negativos!';
  }
  if (config.numerosDecimais) {
    dica += '\n🔢 Atenção: Este nível inclui números decimais!';
  }
  
  if (resultado.length <= 2) {
    dica += '\nDica: O resultado tem ' + resultado.length + ' elemento(s)';
  }
  
  mostrarFeedback('💡 ' + dica, true);
}

function toggleSom() {
  somAtivo = !somAtivo;
  document.getElementById('som').textContent = somAtivo ? '🔊 Som' : '🔇 Som';
  mostrarFeedback(somAtivo ? 'Som ativado!' : 'Som desativado!', true);
}

function fecharTutorial() {
  document.getElementById('tutorial').classList.add('hidden');
  localStorage.setItem('tutorialVisto', 'true');
}

function proximoStep(stepNumber) {
  document.querySelectorAll('.tutorial-step').forEach(step => {
    step.classList.add('hidden');
  });
  
  document.getElementById('step' + stepNumber).classList.remove('hidden');
}

function reiniciarTutorial() {
  proximoStep(1);
}

function abrirTutorial() {
  document.getElementById('tutorial').classList.remove('hidden');
  proximoStep(1);
}

function pularTutorial() {
  localStorage.setItem('tutorialVisto', 'true');
  fecharTutorial();
}

function selecionarAvatar(emoji) {
  document.querySelectorAll('.avatar').forEach(av => av.classList.remove('selected'));
  event.target.classList.add('selected');
  avatarSelecionado = emoji;
}

function criarPerfil() {
  let nome = document.getElementById('nomeUsuario').value.trim();
  if (!nome) {
    mostrarFeedback('Digite um nome!', false);
    return;
  }
  
  usuario = {
    nome: nome,
    avatar: avatarSelecionado,
    melhorPontuacao: 0,
    totalJogos: 0,
    totalAcertos: 0,
    dataCriacao: new Date().toLocaleDateString()
  };
  
  localStorage.setItem('usuario', JSON.stringify(usuario));
  document.getElementById('loginModal').classList.remove('show');
  
  if (!localStorage.getItem('tutorialVisto')) {
    document.getElementById('tutorial').classList.remove('hidden');
  }
  
  atualizarPerfilInterface();
  mostrarFeedback('Perfil criado com sucesso!', true);
}

function atualizarPerfilInterface() {
  if (usuario) {
    document.querySelector('.header h1').textContent = `🎯 Jogo dos Conjuntos - ${usuario.avatar} ${usuario.nome}`;
  }
}

function abrirRanking() {
  atualizarRanking();
  document.getElementById('rankingModal').classList.add('show');
}

function fecharRanking() {
  document.getElementById('rankingModal').classList.remove('show');
}

function atualizarRanking() {
  let rankingList = document.getElementById('rankingList');
  
  if (ranking.length === 0) {
    rankingList.innerHTML = '<p>Nenhum jogador no ranking ainda!</p>';
    return;
  }
  
  ranking.sort((a, b) => b.melhorPontuacao - a.melhorPontuacao);
  
  rankingList.innerHTML = ranking.map((jogador, index) => `
    <div class="ranking-item">
      <div class="ranking-position">${index + 1}º</div>
      <div class="ranking-avatar">${jogador.avatar}</div>
      <div class="ranking-info">
        <div class="ranking-nome">${jogador.nome}</div>
        <div class="ranking-pontos">${jogador.melhorPontuacao} pontos</div>
      </div>
    </div>
  `).join('');
}

function abrirPerfil() {
  if (!usuario) {
    mostrarFeedback('Crie um perfil primeiro!', false);
    return;
  }
  
  let perfilInfo = document.getElementById('perfilInfo');
  perfilInfo.innerHTML = `
    <div style="text-align: center; margin-bottom: 20px;">
      <div style="font-size: 4em;">${usuario.avatar}</div>
      <h2>${usuario.nome}</h2>
    </div>
    <div class="perfil-stat">
      <span>Melhor Pontuação:</span>
      <span>${usuario.melhorPontuacao}</span>
    </div>
    <div class="perfil-stat">
      <span>Total de Jogos:</span>
      <span>${usuario.totalJogos}</span>
    </div>
    <div class="perfil-stat">
      <span>Total de Acertos:</span>
      <span>${usuario.totalAcertos}</span>
    </div>
    <div class="perfil-stat">
      <span>Taxa de Acerto:</span>
      <span>${usuario.totalJogos > 0 ? Math.round((usuario.totalAcertos / (usuario.totalJogos * 3)) * 100) : 0}%</span>
    </div>
    <div class="perfil-stat">
      <span>Membro desde:</span>
      <span>${usuario.dataCriacao}</span>
    </div>
  `;
  
  document.getElementById('perfilModal').classList.add('show');
}

function fecharPerfil() {
  document.getElementById('perfilModal').classList.remove('show');
}

function resetarPerfil() {
  if (confirm('Tem certeza que deseja resetar seu perfil? Todos os dados serão perdidos!')) {
    localStorage.removeItem('usuario');
    localStorage.removeItem('tutorialVisto');
    localStorage.removeItem('melhorPontuacao');
    location.reload();
  }
}

function salvarNoRanking() {
  if (!usuario) return;
  
  usuario.melhorPontuacao = Math.max(usuario.melhorPontuacao, pontos);
  usuario.totalJogos++;
  usuario.totalAcertos += acertos;
  localStorage.setItem('usuario', JSON.stringify(usuario));
  
  let jogadorNoRanking = ranking.find(j => j.nome === usuario.nome);
  if (jogadorNoRanking) {
    jogadorNoRanking.melhorPontuacao = usuario.melhorPontuacao;
    jogadorNoRanking.avatar = usuario.avatar;
  } else {
    ranking.push({
      nome: usuario.nome,
      avatar: usuario.avatar,
      melhorPontuacao: usuario.melhorPontuacao
    });
  }
  
  localStorage.setItem('ranking', JSON.stringify(ranking));
}

function inicializarSons() {
  // Placeholder para sons
}

// Atalhos de teclado
document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && document.getElementById('inputResposta').classList.contains('show')) {
    confirmarResposta();
  }
  if (e.key === 'Escape') {
    cancelarResposta();
  }
  if (e.key === ' ') {
    e.preventDefault();
    verificarResposta();
  }
});

// Funções globais
window.novaRodada = novaRodada;
window.verificarResposta = verificarResposta;
window.fecharTutorial = fecharTutorial;
window.confirmarResposta = confirmarResposta;
window.cancelarResposta = cancelarResposta;
window.mostrarDica = mostrarDica;
window.toggleSom = toggleSom;
window.proximoStep = proximoStep;
window.reiniciarTutorial = reiniciarTutorial;
window.abrirTutorial = abrirTutorial;
window.pularTutorial = pularTutorial;
window.selecionarAvatar = selecionarAvatar;
window.criarPerfil = criarPerfil;
window.abrirRanking = abrirRanking;
window.fecharRanking = fecharRanking;
window.abrirPerfil = abrirPerfil;
window.fecharPerfil = fecharPerfil;
window.resetarPerfil = resetarPerfil;
window.atualizarOperacaoInterface = atualizarOperacaoInterface;
window.atualizarBotaoVerificar = atualizarBotaoVerificar;