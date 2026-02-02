const BASE_BLOCK_SIZE = 10;
const BASE_BLOCK_PRICE = 10000;

const extrasCatalog = {
  ventanas: { label: "Limpieza de ventanas", price: 8000 },
  horno: { label: "Limpieza de horno", price: 6000 },
  refrigerador: { label: "Limpieza de refrigerador", price: 6000 },
  alfombras: { label: "Lavado de alfombras", price: 12000 },
  banos: { label: "Desinfección profunda de baños", price: 9000 },
  jardin: { label: "Orden y limpieza de terraza/jardín", price: 10000 },
};

const areaInput = document.getElementById("area");
const baseCost = document.getElementById("base-cost");
const baseDetail = document.getElementById("base-detail");
const extrasCost = document.getElementById("extras-cost");
const extrasList = document.getElementById("extras-list");
const totalCost = document.getElementById("total-cost");
const copyButton = document.getElementById("copy-summary");
const copyFeedback = document.getElementById("copy-feedback");
const form = document.getElementById("quote-form");

const currencyFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

const formatCurrency = (value) => currencyFormatter.format(value);

const getSelectedExtras = () =>
  Array.from(document.querySelectorAll('input[name="extras"]:checked'))
    .map((input) => extrasCatalog[input.value])
    .filter(Boolean);

const calculateBaseCost = (area) => {
  if (!area || area <= 0) {
    return { total: 0, blocks: 0 };
  }

  const blocks = Math.ceil(area / BASE_BLOCK_SIZE);
  return { total: blocks * BASE_BLOCK_PRICE, blocks };
};

const updateSummary = () => {
  const area = Number(areaInput.value);
  const { total: baseTotal, blocks } = calculateBaseCost(area);
  const selectedExtras = getSelectedExtras();
  const extrasTotal = selectedExtras.reduce((sum, extra) => sum + extra.price, 0);
  const total = baseTotal + extrasTotal;

  baseCost.textContent = formatCurrency(baseTotal);
  baseDetail.textContent =
    blocks > 0
      ? `${blocks} tramo${blocks === 1 ? "" : "s"} de ${BASE_BLOCK_SIZE} m²`
      : "Ingresa los m² para calcular.";

  extrasCost.textContent = formatCurrency(extrasTotal);
  extrasList.innerHTML = "";

  if (selectedExtras.length > 0) {
    selectedExtras.forEach((extra) => {
      const item = document.createElement("li");
      item.textContent = `${extra.label}: ${formatCurrency(extra.price)}`;
      extrasList.appendChild(item);
    });
  }

  totalCost.textContent = formatCurrency(total);
};

const buildCopyText = () => {
  const area = Number(areaInput.value);
  const { total: baseTotal, blocks } = calculateBaseCost(area);
  const selectedExtras = getSelectedExtras();
  const extrasTotal = selectedExtras.reduce((sum, extra) => sum + extra.price, 0);
  const total = baseTotal + extrasTotal;

  const lines = [
    `Cotización limpieza de casa`,
    `Área: ${area || 0} m² (${blocks} tramo${blocks === 1 ? "" : "s"})`,
    `Costo base: ${formatCurrency(baseTotal)}`,
  ];

  if (selectedExtras.length > 0) {
    lines.push("Adicionales:");
    selectedExtras.forEach((extra) => {
      lines.push(`- ${extra.label}: ${formatCurrency(extra.price)}`);
    });
  } else {
    lines.push("Adicionales: ninguno");
  }

  lines.push(`Total estimado: ${formatCurrency(total)}`);

  return lines.join("\n");
};

const copySummary = async () => {
  copyFeedback.textContent = "";

  try {
    await navigator.clipboard.writeText(buildCopyText());
    copyFeedback.textContent = "Cotización copiada al portapapeles.";
  } catch (error) {
    copyFeedback.textContent =
      "No se pudo copiar automáticamente. Selecciona el texto manualmente.";
  }
};

form.addEventListener("input", updateSummary);
copyButton.addEventListener("click", copySummary);

updateSummary();
