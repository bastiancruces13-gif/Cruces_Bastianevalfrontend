document.getElementById('btnCalcular').addEventListener('click', function() {
    const errorBox = document.getElementById('errorBox');
    const listaErrores = document.getElementById('listaErrores');
    const resDiv = document.getElementById('resultadoFinal');
    
    const cliente = document.getElementById('cliente').value;
    const totalPresupuesto = parseFloat(document.getElementById('presupuesto').value);
    
    const rows = document.querySelectorAll('.canal-row');
    let errores = [];
    let sumaPorcentajes = 0;
    let canalesData = [];

    if (!cliente.trim()) errores.push("El nombre del cliente es obligatorio.");
    if (isNaN(totalPresupuesto) || totalPresupuesto <= 0) {
        errores.push("El presupuesto mensual debe ser un número mayor que 0.");
    }

    rows.forEach((row, index) => {
        const nombre = row.querySelector('.canal-nombre').value;
        const porcentaje = parseFloat(row.querySelector('.canal-porcentaje').value) || 0;
        const cpc = parseFloat(row.querySelector('.canal-cpc').value) || 0;

        if (!nombre.trim()) errores.push(`El nombre del canal ${index + 1} debe estar lleno.`);
        if (porcentaje < 0 || porcentaje > 100) {
            errores.push(`El % del canal ${index + 1} debe estar entre 0 y 100.`);
        }
        if (cpc <= 0) {
            errores.push(`El CPC del canal ${index + 1} debe ser mayor que 0.`);
        }
        
        sumaPorcentajes += porcentaje;
        canalesData.push({ nombre, porcentaje, cpc });
    });

    if (sumaPorcentajes !== 100) {
        errores.push(`Los porcentajes deben sumar 100% (actual: ${sumaPorcentajes}%).`);
    }

    if (errores.length > 0) {
        listaErrores.innerHTML = errores.map(e => `<li>${e}</li>`).join('');
        errorBox.style.display = 'block';
        resDiv.innerHTML = "";
    } else {
        errorBox.style.display = 'none';
        calcularYMostrar(totalPresupuesto, canalesData, resDiv);
    }
});

function calcularYMostrar(total, data, contenedor) {
    let clicsTotales = 0;
    
    data.forEach(c => {
        c.monto = total * (c.porcentaje / 100);
        c.clics = c.monto / c.cpc;
        clicsTotales += c.clics;
    });

    let html = "<h3>Resultados de la Proyección:</h3>";
    
    data.forEach(c => {
        const ratio = (c.clics / clicsTotales) * 100;
        let categoria = "";

        if (ratio > 50) categoria = "Canal Estrella";
        else if (ratio >= 20) categoria = "Canal Principal";
        else if (ratio >= 10) categoria = "Canal Secundario";
        else categoria = "Canal Marginal";

        const montoFormato = new Intl.NumberFormat('es-CL', { 
            style: 'currency', 
            currency: 'CLP', 
            minimumFractionDigits: 0 
        }).format(c.monto);
        
        html += `<div class="res-item">
            <strong>${c.nombre}:</strong> Inversión: ${montoFormato} | 
            Clics: ${Math.floor(c.clics)} - <strong>${categoria}</strong>
        </div>`;
    });
    
    html += `<h4>Total de clics del mes: ${Math.floor(clicsTotales)}</h4>`;
    contenedor.innerHTML = html;
}