(function () {
  "use strict";

  const form = document.getElementById("wizard-form");
  const btn = document.getElementById("btn-gerar");
  const statusMsg = document.getElementById("status-msg");
  const errorsBox = document.getElementById("form-errors");

  // ---------------------------------------------------------------------
  // Helpers de exibição condicional
  // ---------------------------------------------------------------------
  function show(el) { el.classList.remove("hidden"); }
  function hide(el) { el.classList.add("hidden"); }
  function setVisible(el, visible) { visible ? show(el) : hide(el); }

  // ---------------------------------------------------------------------
  // Modal de confirmação (liberado só quando os 4 itens são marcados)
  // ---------------------------------------------------------------------
  const modal = document.getElementById("modal-confirmacao");
  const modalChecks = Array.from(modal.querySelectorAll("[data-modal-chk]"));
  const btnModalConfirmar = document.getElementById("btn-modal-confirmar");

  function atualizarBotaoModal() {
    btnModalConfirmar.disabled = !modalChecks.every((chk) => chk.checked);
  }
  modalChecks.forEach((chk) => chk.addEventListener("change", atualizarBotaoModal));

  btnModalConfirmar.addEventListener("click", () => {
    hide(modal);
    document.body.style.overflow = "";
  });

  document.body.style.overflow = "hidden";

  const blocoRepresentante = document.getElementById("bloco-representante");
  const wrapRepresentanteToggle = document.getElementById("wrap-representante-toggle");
  const chkRepresentanteEnvolvido = document.getElementById("chk-representante-envolvido");
  const wrapPjMultiplos = document.getElementById("wrap-pj-multiplos");
  const blocoPjQuantidade = document.getElementById("bloco-pj-quantidade");
  const wrapMenor = document.getElementById("wrap-menor");
  const chkMenorPais = document.getElementById("chk-menor-pais");
  const blocoMenorPais = document.getElementById("bloco-menor-pais");
  const opcaoCreditoRepresentante = document.getElementById("opcao-credito-representante");
  const opcaoCreditoDividido = document.getElementById("opcao-credito-dividido");
  const opcaoEscritorioRepresentante = document.getElementById("opcao-escritorio-representante");
  const hintEscritorioIndicado = document.getElementById("hint-escritorio-indicado");
  const hintEscritorioRepresentante = document.getElementById("hint-escritorio-representante");
  const hintEscritorioLevantador = document.getElementById("hint-escritorio-levantador");
  const hintEscritorioBeneficiario = document.getElementById("hint-escritorio-beneficiario");
  const wrapEscritorioTitular = document.getElementById("wrap-escritorio-titular");
  const hintTitularReuso = document.getElementById("hint-titular-reuso");
  const blocoTitularAdvogado = document.getElementById("bloco-titular-advogado");
  const blocoTitularEscritorio = document.getElementById("bloco-titular-escritorio");
  const blocoBancoEscritorio = document.getElementById("bloco-banco-escritorio");
  const hintDividido = document.getElementById("hint-dividido");
  const blocoBancoBeneficiario = document.getElementById("bloco-banco-beneficiario");
  const blocoBancoRepresentante = document.getElementById("bloco-banco-representante");
  const blocoEspecie = document.getElementById("bloco-especie");
  const blocoIR = document.getElementById("bloco-ir");
  const blocoDeclaracaoIsencao = document.getElementById("bloco-declaracao-isencao");
  const blocoValorIsencao = document.getElementById("bloco-valor-isencao");
  const blocoValorInput = document.getElementById("bloco-valor-input");
  const hintValorNaoInformado = document.getElementById("hint-valor-nao-informado");
  const blocoAnalfabeto = document.getElementById("bloco-analfabeto");
  const blocoRogo = document.getElementById("bloco-rogo");
  const blocoTestemunhasDiretas = document.getElementById("bloco-testemunhas-diretas");

  function radioValue(name) {
    const el = form.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : null;
  }

  function pjMultiplosAtivo() {
    return radioValue("beneficiario_pj_multiplos_assinantes") === "sim";
  }

  // Menor de idade representado pelo pai e pela mãe (ambos assinam). Segue a
  // mesma lógica da PJ com múltiplos assinantes: os dois nomes/CPFs vão, em
  // ordem, para o campo "Representante Legal" do PDF.
  function menorPaisAtivo() {
    return chkMenorPais.checked;
  }

  // Vários assinantes no campo "Representante Legal" (PJ ou pai e mãe).
  function assinantesMultiplos() {
    return pjMultiplosAtivo() || menorPaisAtivo();
  }

  // Um representante legal/procurador pode estar envolvido mesmo quando é
  // o próprio beneficiário quem preenche o formulário (ex.: para receber
  // parte do valor por rateio) — por isso essa condição é independente de
  // "quem está preenchendo". A pessoa jurídica com múltiplos assinantes
  // também conta como representante envolvido (os nomes/CPFs vão para o
  // mesmo campo "Representante Legal" do PDF).
  function representanteEnvolvido() {
    if (assinantesMultiplos()) return true;
    if (radioValue("quem_preenche") === "procurador") return true;
    return chkRepresentanteEnvolvido.checked;
  }

  function atualizarBeneficiarioPJ() {
    const cpfCnpjInput = form.querySelector('input[name="beneficiario.cpf_cnpj"]');
    const digits = (cpfCnpjInput.value || "").replace(/\D/g, "");
    const isCnpj = digits.length === 14;
    setVisible(wrapPjMultiplos, isCnpj);
    // A opção de menor (pai e mãe) só se aplica a pessoa física.
    setVisible(wrapMenor, !isCnpj);
    if (isCnpj) chkMenorPais.checked = false;
    if (!isCnpj) {
      const radioNao = form.querySelector('input[name="beneficiario_pj_multiplos_assinantes"][value="nao"]');
      if (radioNao) radioNao.checked = true;
    }
    atualizarPjMultiplos();
  }

  function atualizarPjMultiplos() {
    setVisible(blocoPjQuantidade, pjMultiplosAtivo());
    setVisible(blocoMenorPais, menorPaisAtivo());
    atualizarQuemPreenche();
  }

  function atualizarQuemPreenche() {
    const isProcurador = radioValue("quem_preenche") === "procurador";
    const multiplos = assinantesMultiplos();
    setVisible(wrapRepresentanteToggle, !isProcurador && !multiplos);
    if (isProcurador) chkRepresentanteEnvolvido.checked = true;
    atualizarRepresentanteVisibility();
  }

  function atualizarRepresentanteVisibility() {
    const envolvido = representanteEnvolvido();
    const multiplos = assinantesMultiplos();
    setVisible(blocoRepresentante, envolvido && !multiplos);
    setVisible(opcaoCreditoRepresentante, envolvido);
    setVisible(opcaoCreditoDividido, envolvido);
    if (!envolvido) {
      ["credito_representante", "credito_dividido"].forEach((val) => {
        const radio = form.querySelector(`input[name="forma_recebimento"][value="${val}"]`);
        if (radio && radio.checked) radio.checked = false;
      });
      atualizarFormaRecebimento();
    }
    atualizarEscritorioPapel();
  }

  function beneficiarioEhCnpj() {
    const input = form.querySelector('input[name="beneficiario.cpf_cnpj"]');
    return (input.value || "").replace(/\D/g, "").length === 14;
  }

  // Crédito ao advogado/escritório. Condição ("escritorio_papel"):
  //  - indicado: o beneficiário indica a conta do advogado/escritório
  //    (bloco do BENEFICIÁRIO no PDF);
  //  - representante: o advogado recebe como representante legal
  //    (bloco do REPRESENTANTE LEGAL no PDF);
  //  - levantador: o advogado/escritório recebe como beneficiário, ex.:
  //    honorários (bloco do BENEFICIÁRIO no PDF).
  // Titular ("escritorio_titular"): advogado (pessoa física) ou escritório
  // (razão social + CNPJ). Se o escritório é o próprio beneficiário (CNPJ no
  // início do formulário), os dados do beneficiário são aproveitados.
  function atualizarEscritorioPapel() {
    const envolvido = representanteEnvolvido();
    const radioRep = form.querySelector('input[name="escritorio_papel"][value="representante"]');
    setVisible(opcaoEscritorioRepresentante, envolvido);
    if (!envolvido && radioRep.checked) radioRep.checked = false;

    const papel = radioValue("escritorio_papel");
    const reusoBeneficiario = papel === "levantador" && beneficiarioEhCnpj();
    setVisible(hintEscritorioIndicado, papel === "indicado");
    setVisible(hintEscritorioRepresentante, papel === "representante");
    setVisible(hintEscritorioLevantador, papel === "levantador" && !reusoBeneficiario);
    setVisible(hintEscritorioBeneficiario, reusoBeneficiario);

    const pedeTitular = !!papel && !reusoBeneficiario;
    setVisible(wrapEscritorioTitular, pedeTitular);
    const titular = radioValue("escritorio_titular");
    setVisible(blocoTitularEscritorio, pedeTitular && titular === "escritorio");
    setVisible(blocoTitularAdvogado, pedeTitular && titular === "advogado" && papel === "indicado");

    // Advogado como representante ou como beneficiário: dados já informados.
    const reusoAdvogado = pedeTitular && titular === "advogado" && papel !== "indicado";
    setVisible(hintTitularReuso, reusoAdvogado);
    if (reusoAdvogado) {
      hintTitularReuso.textContent = papel === "representante"
        ? "Titular da conta: o representante legal (advogado), com o nome e o CPF já informados acima."
        : "Titular da conta: o beneficiário (advogado), com o nome e o CPF já informados no início do formulário.";
    }
  }

  function atualizarTipoDeposito() {
    const v = radioValue("tipo_deposito");
    setVisible(blocoIR, v === "precatorio");
  }

  function atualizarFormaRecebimento() {
    const v = radioValue("forma_recebimento");
    setVisible(blocoBancoBeneficiario, v === "credito_beneficiario" || v === "credito_dividido");
    setVisible(blocoBancoRepresentante, v === "credito_representante" || v === "credito_dividido");
    setVisible(blocoBancoEscritorio, v === "credito_escritorio");
    setVisible(blocoEspecie, v === "especie");
    setVisible(hintDividido, v === "credito_dividido");
    atualizarEscritorioPapel();
  }

  function atualizarIsencao() {
    const v = radioValue("ir.isento");
    setVisible(blocoDeclaracaoIsencao, v === "sim");
  }

  function atualizarTipoDeclaracao() {
    const v = radioValue("ir.declaracao.tipo");
    setVisible(blocoValorIsencao, v === "isento");
  }

  function atualizarValorConhecido() {
    const conhecido = document.getElementById("chk-valor-atualizado").checked;
    setVisible(blocoValorInput, conhecido);
    setVisible(hintValorNaoInformado, !conhecido);
  }

  function atualizarAnalfabeto() {
    const v = radioValue("analfabeto.resposta");
    setVisible(blocoAnalfabeto, v === "sim");
  }

  function atualizarModoAnalfabeto() {
    const v = radioValue("analfabeto.modo");
    setVisible(blocoRogo, v === "rogo");
    setVisible(blocoTestemunhasDiretas, v === "testemunhas");
  }

  form.addEventListener("change", (ev) => {
    const name = ev.target.name;
    if (name === "quem_preenche") atualizarQuemPreenche();
    if (name === "representante_envolvido") atualizarRepresentanteVisibility();
    if (name === "beneficiario_pj_multiplos_assinantes") atualizarPjMultiplos();
    if (name === "beneficiario_menor_pais") atualizarPjMultiplos();
    if (name === "tipo_deposito") atualizarTipoDeposito();
    if (name === "forma_recebimento") atualizarFormaRecebimento();
    if (name === "escritorio_papel" || name === "escritorio_titular") atualizarEscritorioPapel();
    if (name === "ir.isento") atualizarIsencao();
    if (name === "ir.declaracao.tipo") atualizarTipoDeclaracao();
    if (name === "ir.declaracao.valor_conhecido") atualizarValorConhecido();
    if (name === "analfabeto.resposta") atualizarAnalfabeto();
    if (name === "analfabeto.modo") atualizarModoAnalfabeto();
  });

  form.querySelector('input[name="beneficiario.cpf_cnpj"]').addEventListener("input", atualizarBeneficiarioPJ);

  // Estado inicial
  atualizarBeneficiarioPJ();
  atualizarQuemPreenche();
  atualizarTipoDeposito();
  atualizarFormaRecebimento();
  atualizarIsencao();
  atualizarTipoDeclaracao();
  atualizarValorConhecido();
  atualizarAnalfabeto();
  atualizarModoAnalfabeto();

  // ---------------------------------------------------------------------
  // Máscaras de entrada (CPF, CPF/CNPJ, processo, datas, telefone, valores
  // em R$, percentual, agência/conta, números)
  // ---------------------------------------------------------------------
  function digitsOf(s) { return s.replace(/\D/g, ""); }

  function applyMask(digits, template) {
    let result = "";
    let di = 0;
    for (const ch of template) {
      if (di >= digits.length) break;
      if (ch === "#") {
        result += digits[di++];
      } else {
        result += ch;
      }
    }
    return result;
  }

  function formatCpf(raw) {
    return applyMask(digitsOf(raw).slice(0, 11), "###.###.###-##");
  }

  function formatCnpj(raw) {
    return applyMask(digitsOf(raw).slice(0, 14), "##.###.###/####-##");
  }

  function formatCpfCnpj(raw) {
    const digits = digitsOf(raw).slice(0, 14);
    if (digits.length <= 11) {
      return applyMask(digits, "###.###.###-##");
    }
    return applyMask(digits, "##.###.###/####-##");
  }

  function formatProcesso(raw) {
    return applyMask(digitsOf(raw).slice(0, 20), "#######-##.####.#.##.####");
  }

  function formatData(raw) {
    return applyMask(digitsOf(raw).slice(0, 8), "##/##/####");
  }

  // Número do alvará no padrão AAAA/SSSSSSSSS (ano + sequencial)
  function formatAlvara(raw) {
    return applyMask(digitsOf(raw).slice(0, 13), "####/#########");
  }

  // DDD: 2 dígitos (aceita o zero à esquerda, ex.: 086, e o descarta)
  function formatDdd(raw) {
    let d = digitsOf(raw);
    if (d.length === 3 && d[0] === "0") d = d.slice(1);
    return d.slice(0, 2);
  }

  // Telefone: 8 dígitos (fixo) -> 0000-0000 | 9 dígitos (celular) -> 00000-0000
  function formatFone(raw) {
    const d = digitsOf(raw).slice(0, 9);
    return d.length <= 8 ? applyMask(d, "####-####") : applyMask(d, "#####-####");
  }

  // Apenas dígitos, respeitando o maxlength do campo
  function formatDigitos(raw, input) {
    const d = digitsOf(raw);
    return input.maxLength > 0 ? d.slice(0, input.maxLength) : d;
  }

  // Agência/conta: dígitos, no máximo um hífen e dígito verificador (0-9 ou X)
  function formatAgenciaConta(raw) {
    const s = raw.toUpperCase().replace(/[^0-9X-]/g, "");
    let out = "";
    let hifen = false;
    for (const ch of s) {
      if (out.endsWith("X")) break;            // X só pode ser o último caractere
      if (ch === "-") {
        if (hifen || out === "") continue;
        hifen = true;
      }
      out += ch;
    }
    return out.slice(0, 14);
  }

  // Valor em R$: digita-se só números e o campo preenche da direita para a
  // esquerda (1 -> 0,01 | 1450026 -> 14.500,26)
  function formatMoney(raw) {
    let d = digitsOf(raw).slice(0, 13).replace(/^0+(?=\d)/, "");
    if (!d || /^0+$/.test(d)) return "";
    d = d.padStart(3, "0");
    const inteiro = d.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return inteiro + "," + d.slice(-2);
  }

  // Ao colar, interpreta "14.500,26", "14500.26", "R$ 14500" etc. corretamente
  function moneyPasteToDigits(text) {
    const t = text.replace(/[^\d.,]/g, "");
    let m = t.match(/^(\d[\d.]*),(\d{1,2})$/);
    if (m) return m[1].replace(/\./g, "") + m[2].padEnd(2, "0");
    m = t.match(/^(\d+)\.(\d{1,2})$/);
    if (m) return m[1] + m[2].padEnd(2, "0");
    if (/^\d[\d.]*$/.test(t)) return t.replace(/\./g, "") + "00";
    return null;
  }

  // Percentual: 0 a 100, até 2 casas decimais, vírgula como separador
  function formatPercent(raw) {
    const s = raw.replace(/\./g, ",").replace(/[^\d,]/g, "");
    const idx = s.indexOf(",");
    let inteiro = (idx >= 0 ? s.slice(0, idx) : s).replace(/^0+(?=\d)/, "").slice(0, 3);
    const dec = idx >= 0 ? s.slice(idx + 1).replace(/,/g, "").slice(0, 2) : "";
    if (idx >= 0 && inteiro === "") inteiro = "0";
    if (inteiro === "" ) return "";
    if (parseFloat(inteiro + "." + (dec || "0")) > 100) return "100";
    return idx >= 0 ? inteiro + "," + dec : inteiro;
  }

  // sig = caracteres "significativos" (usados para preservar o cursor);
  // end = true quando o cursor deve ficar sempre no fim (valores/percentual)
  const MASKS = {
    cpf: { format: formatCpf, sig: /\d/g },
    cnpj: { format: formatCnpj, sig: /\d/g },
    cpf_cnpj: { format: formatCpfCnpj, sig: /\d/g },
    processo: { format: formatProcesso, sig: /\d/g },
    data: { format: formatData, sig: /\d/g },
    alvara: { format: formatAlvara, sig: /\d/g },
    ddd: { format: formatDdd, sig: /\d/g },
    fone: { format: formatFone, sig: /\d/g },
    digitos: { format: formatDigitos, sig: /\d/g },
    agencia_conta: { format: formatAgenciaConta, sig: /[0-9X]/g },
    money: { format: formatMoney, end: true },
    percent: { format: formatPercent, end: true },
  };

  function posAposSignificativos(formatado, qtd, sig) {
    if (qtd <= 0) return 0;
    let count = 0;
    for (let i = 0; i < formatado.length; i++) {
      if (formatado[i].match(new RegExp(sig.source))) count++;
      if (count === qtd) return i + 1;
    }
    return formatado.length;
  }

  function initMasks() {
    form.querySelectorAll("[data-mask]").forEach((input) => {
      const mask = MASKS[input.dataset.mask];
      if (!mask) return;

      input.addEventListener("input", () => {
        const raw = input.value;
        const caret = input.selectionStart;
        const noFim = caret === null || caret >= raw.length;
        const formatado = mask.format(raw, input);
        if (formatado === raw) return;
        input.value = formatado;
        if (document.activeElement !== input) return;
        if (mask.end || noFim || !mask.sig) {
          input.setSelectionRange(formatado.length, formatado.length);
        } else {
          const antes = (raw.slice(0, caret).match(mask.sig) || []).length;
          const pos = posAposSignificativos(formatado, antes, mask.sig);
          input.setSelectionRange(pos, pos);
        }
      });

      if (input.dataset.mask === "money") {
        input.addEventListener("paste", (ev) => {
          const texto = (ev.clipboardData || window.clipboardData).getData("text");
          const digits = moneyPasteToDigits(texto);
          if (digits === null) return;   // deixa o comportamento padrão
          ev.preventDefault();
          input.value = formatMoney(digits);
        });
      }
    });
  }
  initMasks();

  // ---------------------------------------------------------------------
  // Combobox de busca de bancos (código + nome)
  // ---------------------------------------------------------------------
  function normalizeText(s) {
    return s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function initBankCombobox(container) {
    const searchInput = container.querySelector("[data-bank-search]");
    const dropdown = container.querySelector("[data-bank-dropdown]");
    const numInput = container.querySelector("[data-bank-num]");
    const nomeInput = container.querySelector("[data-bank-nome]");
    const searchWrap = container.querySelector("[data-bank-search-wrap]");
    const manualWrap = container.querySelector("[data-bank-manual-wrap]");
    const toggleBtn = container.querySelector("[data-bank-toggle]");
    const bancos = window.BANCOS_BR || [];

    function setManualMode(manual) {
      setVisible(manualWrap, manual);
      setVisible(searchWrap, !manual);
      toggleBtn.textContent = manual
        ? "Usar a busca de banco"
        : "Meu banco não está na lista — preencher manualmente";
    }
    setManualMode(false);
    toggleBtn.addEventListener("click", () => {
      const isManual = !manualWrap.classList.contains("hidden");
      setManualMode(!isManual);
    });

    function renderResults(query) {
      const normQuery = normalizeText(query.trim());
      dropdown.innerHTML = "";
      if (!normQuery) {
        hide(dropdown);
        return;
      }
      const results = bancos
        .filter((b) => b.codigo.startsWith(normQuery) || normalizeText(b.nome).includes(normQuery))
        .slice(0, 8);

      if (!results.length) {
        hide(dropdown);
        return;
      }

      results.forEach((b) => {
        const li = document.createElement("li");
        li.textContent = `${b.codigo} — ${b.nome}`;
        li.tabIndex = -1;
        li.addEventListener("mousedown", (ev) => {
          // mousedown (em vez de click) dispara antes do blur do input
          ev.preventDefault();
          numInput.value = b.codigo;
          nomeInput.value = b.nome;
          searchInput.value = `${b.codigo} — ${b.nome}`;
          hide(dropdown);
        });
        dropdown.appendChild(li);
      });
      show(dropdown);
    }

    searchInput.addEventListener("input", () => renderResults(searchInput.value));
    searchInput.addEventListener("focus", () => {
      if (searchInput.value.trim()) renderResults(searchInput.value);
    });
    searchInput.addEventListener("blur", () => {
      setTimeout(() => hide(dropdown), 100);
    });
  }

  form.querySelectorAll("[data-bank-combobox]").forEach(initBankCombobox);

  // ---------------------------------------------------------------------
  // Construção do payload aninhado a partir dos campos "a.b.c" / "a.0"
  // ---------------------------------------------------------------------
  function setPath(obj, path, value) {
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isLast = i === parts.length - 1;
      const isIndex = /^\d+$/.test(part);
      const key = isIndex ? Number(part) : part;

      if (isLast) {
        cur[key] = value;
      } else {
        const nextIsIndex = /^\d+$/.test(parts[i + 1]);
        if (cur[key] === undefined) {
          cur[key] = nextIsIndex ? [] : {};
        }
        cur = cur[key];
      }
    }
  }

  function buildPayload() {
    const data = {};
    const seenRadioGroups = new Set();
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.disabled) continue;
      if (el.type === "radio") {
        if (!el.checked) continue;
      }
      if (el.type === "checkbox" && !el.checked) continue;
      if (!el.value) continue;
      setPath(data, el.name, el.value);
    }
    return data;
  }

  // ---------------------------------------------------------------------
  // Envio
  // ---------------------------------------------------------------------
  function mostrarErros(lista) {
    errorsBox.innerHTML = "";
    if (!lista || !lista.length) {
      hide(errorsBox);
      return;
    }
    const title = document.createElement("strong");
    title.textContent = "Corrija os itens abaixo antes de gerar o PDF:";
    const ul = document.createElement("ul");
    lista.forEach((msg) => {
      const li = document.createElement("li");
      li.textContent = msg;
      ul.appendChild(li);
    });
    errorsBox.appendChild(title);
    errorsBox.appendChild(ul);
    show(errorsBox);
    errorsBox.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();

    if (!form.reportValidity()) {
      return;
    }

    mostrarErros(null);
    btn.disabled = true;
    statusMsg.textContent = "Gerando PDF...";
    statusMsg.className = "status-msg";

    const payload = buildPayload();

    try {
      const resp = await fetch("/api/gerar-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (resp.status === 422) {
        const body = await resp.json();
        mostrarErros(body.erros || ["Há campos pendentes de preenchimento."]);
        statusMsg.textContent = "";
        return;
      }

      if (!resp.ok) {
        const text = await resp.text();
        throw new Error(`Erro do servidor (${resp.status}): ${text}`);
      }

      const blob = await resp.blob();
      const disposition = resp.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="?([^"]+)"?/);
      const filename = match ? match[1] : "formulario_resgate.pdf";

      ultimoPdfBlob = blob;
      ultimoPdfFilename = filename;
      await abrirPreviewPdf(blob);

      statusMsg.textContent = "PDF gerado com sucesso.";
      statusMsg.className = "status-msg ok";
    } catch (err) {
      console.error(err);
      statusMsg.textContent = "Não foi possível gerar o PDF. Tente novamente.";
      statusMsg.className = "status-msg err";
    } finally {
      btn.disabled = false;
    }
  });

  // ---------------------------------------------------------------------
  // Modal de preview do PDF gerado (PDF.js) — Download / Editar / Novo
  // ---------------------------------------------------------------------
  let ultimoPdfBlob = null;
  let ultimoPdfFilename = null;

  const modalPreview = document.getElementById("modal-preview");
  const pdfPreviewContainer = document.getElementById("pdf-preview-container");
  const btnPdfDownload = document.getElementById("btn-pdf-download");
  const btnPdfEditar = document.getElementById("btn-pdf-editar");
  const btnPdfNovo = document.getElementById("btn-pdf-novo");

  async function abrirPreviewPdf(blob) {
    show(modalPreview);
    document.body.style.overflow = "hidden";
    pdfPreviewContainer.innerHTML = "<p class=\"hint\">Carregando pré-visualização...</p>";
    try {
      await window.renderPdfPreview(blob, pdfPreviewContainer);
    } catch (err) {
      console.error(err);
      pdfPreviewContainer.innerHTML = "<p class=\"hint\">Não foi possível pré-visualizar o PDF, mas o download continua disponível.</p>";
    }
  }

  function fecharPreviewPdf() {
    hide(modalPreview);
    document.body.style.overflow = "";
  }

  btnPdfDownload.addEventListener("click", () => {
    if (!ultimoPdfBlob) return;
    const url = window.URL.createObjectURL(ultimoPdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = ultimoPdfFilename || "formulario_resgate.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  });

  btnPdfEditar.addEventListener("click", () => {
    // Só fecha o modal; os dados preenchidos no formulário continuam
    // intactos para o usuário ajustar.
    fecharPreviewPdf();
  });

  btnPdfNovo.addEventListener("click", () => {
    fecharPreviewPdf();
    form.reset();
    ultimoPdfBlob = null;
    ultimoPdfFilename = null;
    mostrarErros(null);
    statusMsg.textContent = "";
    statusMsg.className = "status-msg";
    // Reaplica o estado inicial de todos os blocos condicionais, já que
    // form.reset() não dispara os listeners de "change" necessários.
    atualizarBeneficiarioPJ();
    atualizarQuemPreenche();
    atualizarTipoDeposito();
    atualizarFormaRecebimento();
    atualizarIsencao();
    atualizarTipoDeclaracao();
    atualizarValorConhecido();
    atualizarAnalfabeto();
    atualizarModoAnalfabeto();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();
