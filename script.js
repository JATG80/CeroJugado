// ===================================================
// MOSTRAR TEXTAREA POR CADA SELECT
// ===================================================
document.querySelectorAll('.turno').forEach(select => {
    select.addEventListener('change', function () {

        let textarea = this.parentNode.querySelector(
            `.comentario[data-id="${this.dataset.id}"]`
        );

        if (!textarea) {
            textarea = document.createElement('textarea');
            textarea.className = 'form-control comentario mt-2';
            textarea.placeholder = 'Comentarios obligatorios...';
            textarea.setAttribute('data-id', this.dataset.id);
            this.parentNode.appendChild(textarea);
        }
    });
});


// ===================================================
// VALIDAR COMENTARIOS OBLIGATORIOS
// ===================================================
function validarComentarios() {
    let valido = true;
    let faltantes = [];

    document.querySelectorAll('.turno').forEach(select => {
        if (select.value !== "") {

            const textarea = document.querySelector(
                `.comentario[data-id="${select.dataset.id}"]`
            );

            if (!textarea || textarea.value.trim() === "") {
                valido = false;
                textarea?.classList.add("is-invalid");
                faltantes.push(select.previousElementSibling.innerText);
            } else {
                textarea.classList.remove("is-invalid");
            }
        }
    });

    if (!valido) {
        alert(
            "Debes escribir comentarios en los siguientes puntos:\n\n" +
            faltantes.join("\n")
        );
    }

    const observaciones = document.getElementById("observaciones")?.value.trim();
    if (!observaciones) {
        alert("Debes llenar el campo de OBSERVACIONES.");
        document.getElementById("observaciones").focus();
        return false;
    }

    return valido;
}


// ===================================================
// NOMBRE DEL ARCHIVO: folio_licencia
// ===================================================
function generarNombreArchivo() {
    const folio = document.getElementById("folio")?.value.trim() || "SIN_FOLIO";
    const licencia = document.getElementById("licencia")?.value.trim() || "SIN_LICENCIA";

    return `${folio}_${licencia}`.replace(/\s+/g, "_");
}


// ===================================================
// FILA DEL REPORTE (RESPETA ENTER)
// ===================================================
function fila(texto, id) {
    const select = document.querySelector(`.turno[data-id="${id}"]`);
    const estado = select?.value || "";

    const textarea = document.querySelector(`.comentario[data-id="${id}"]`);
    const comentario = textarea?.value
        ? textarea.value.replace(/\n/g, "<br>")
        : "";

    return `
        <tr>
            <td class="col-concepto">${texto}</td>
            <td class="col-estatus">${estado}</td>
            <td class="col-comentarios">${comentario}</td>
        </tr>
    `;
}



// ===================================================
// GENERAR REPORTE (PDF / JPG)
// ===================================================
function generarChecklistFormato() {
    const cont = document.getElementById("reporte-checklist");
    cont.style.display = "block";

    const folio = document.getElementById("folio").value;
    const licencia = document.getElementById("licencia").value;
    const sala = document.getElementById("sala").value;
    const tecnico = document.getElementById("tecnico").value;
    const zonaterminal = document.getElementById("zonaterminal")?.value || "";
    const observaciones = document
        .getElementById("observaciones")
        .value.replace(/\n/g, "<br>");

    cont.innerHTML = `
    <style>
    .reporte-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
        table-layout: fixed; /* 🔑 CLAVE */
    }

    .reporte-table tr td {
    text-align: center;
    vertical-align: middle;
}


    .reporte-table th,
    .reporte-table td {
        border: 1px solid #000;
        padding: 6px;
        vertical-align: top;
        word-wrap: break-word;
        overflow-wrap: break-word;
    }

    /* Anchos FIJOS de columnas */
    .col-concepto {
        width: 30%;
    }

    .col-estatus {
        width: 15%;
        text-align: center;
    }

    .col-comentarios {
        width: 55%;
        min-height: 90px; /* 🔑 MISMO ESPACIO SIEMPRE */
    }

    .titulo {
        background: #00a0df;
        font-weight: bold;
        text-align: center;
        font-size: 18px;
    }

    .header {
        background: #00a0df;
        font-weight: bold;
        text-align: center;
    }
</style>


    <table class="reporte-table">
        <tr>
            <td colspan="3" class="titulo">CHECKLIST FOLIO CERO JUGADO</td>
        </tr>

        <tr>
            <td colspan="2"><b>FOLIO:</b> ${folio}</td>
            <td><b>LICENCIA:</b> ${licencia}</td>
        </tr>

        <tr>
            <td colspan="3"><b>SALA:</b> ${sala}</td>
        </tr>


        <tr class="header">
    <th class="col-concepto">REVISION</th>
    <th class="col-estatus">ESTATUS</th>
    <th class="col-comentarios">COMENTARIOS</th>
</tr>

        <tr>
            <td >ZONA DONDE SE ENCUENTRA LA TERMINAL</td>
            <td colspan="2">${zonaterminal}</td>
        </tr>


        ${fila("REVISION BOTONES","alineacion-terminales")}
        ${fila("REVISION TOUCH","limpieza-muebles")}
        ${fila("HISTORICO DE JUGADAS Y PAGOS","revision-touch-audio")}
        ${fila("REVISION DE LICENCIA","limpieza-botoneras")}
        ${fila("SISTEMA DE PAGO","revision-degradacion-leds")}
        ${fila("REVISION DE SWITCH (ISLA)","revision-detalles-esteticos")}
        ${fila("OPERATIVA / INOPERATIVA","revision-placas")}
        ${fila("REFACCION","revision-estructuras")}
        ${fila("FOLIO RELACIONADO (DESCRIBIR)","alineacion-pantallas")}

        <tr>
            <td >OBSERVACIONES</td>
            <td colspan="2">${observaciones}</td>
        </tr>

        <tr>
            <td colspan="3"><b>NOMBRE DEL TECNICO:</b> ${tecnico}</td>
        </tr>

        <tr>
            <td colspan="3" style="font-size:13px;padding:10px;text-align:center;background:#00a0df;">
            <b>Nota:</b><br>
            Sera necesario especifiquen todo lo que haya alrededor de la maquina en el campo de observaciones y que pudiera estar afectando para que no sea jugada. Tenemos algunas maquinas que se han estado reportando semana a semana.
            </td>
        </tr>

    </table>
    `;
}


// ===================================================
// BOTÓN PDF
// ===================================================
document.getElementById("btn-pdf").addEventListener("click", async () => {
    if (!validarComentarios()) return;

    generarChecklistFormato();

    const element = document.getElementById("reporte-checklist");
    const canvas = await html2canvas(element, { scale: 3 });
    const img = canvas.toDataURL("image/jpeg", 1.0);

    const pdf = new jspdf.jsPDF("p", "pt", "letter");
    pdf.addImage(img, "JPEG", 30, 20, 550, canvas.height * (550 / canvas.width));

    pdf.save(`${generarNombreArchivo()}.pdf`);
});


// ===================================================
// BOTÓN JPG
// ===================================================
document.getElementById("btn-jpg").addEventListener("click", async () => {
    if (!validarComentarios()) return;

    generarChecklistFormato();

    const element = document.getElementById("reporte-checklist");
    const canvas = await html2canvas(element, { scale: 3 });
    const img = canvas.toDataURL("image/jpeg", 1.0);

    const a = document.createElement("a");
    a.href = img;
    a.download = `${generarNombreArchivo()}.jpg`;
    a.click();
});

// ===================================================
// BOTÓN TXT
// ===================================================

document.getElementById("btn-txt").addEventListener("click", () => {

    if (!validarComentarios()) return;

    const folio = document.getElementById("folio")?.value || "";
    const licencia = document.getElementById("licencia")?.value || "";
    const sala = document.getElementById("sala").value;
    const tecnico = document.getElementById("tecnico").value;
    const zonaterminal = document.getElementById("zonaterminal")?.value || "";
    const observaciones = document.getElementById("observaciones")?.value || "";

    let texto = "";
    texto += "CHECKLIST CERO JUGADO\n\n";
    texto += `FOLIO: ${folio}\n`;
    texto += `LICENCIA: ${licencia}\n`;
    texto += `SALA: ${sala}\n\n`;

    texto += `ZONA DONDE SE ENCUENTRA LA TERMINAL:\n${zonaterminal}\n`;

    const items = [
        { label: "REVISION BOTONES", id: "alineacion-terminales" },
        { label: "REVISION TOUCH", id: "limpieza-muebles" },
        { label: "HISTORICO DE JUGADAS, PAGOS Y AFT", id: "revision-touch-audio" },
        { label: "REVISION DE LICENCIA", id: "limpieza-botoneras" },
        { label: "SISTEMA DE PAGO", id: "revision-degradacion-leds" },
        { label: "REVISION DE SWITCH (ISLA)", id: "revision-detalles-esteticos" },
        { label: "OPERATIVA / INOPERATIVA", id: "revision-placas" },
        { label: "REFACCION", id: "revision-estructuras" },
        { label: "FOLIO RELACIONADO (DESCRIBIR)", id: "alineacion-pantallas" },
    ];

    items.forEach(i => {
        const select = document.querySelector(`.turno[data-id="${i.id}"]`);
        const estado = select?.value || "";

        const textarea = document.querySelector(`.comentario[data-id="${i.id}"]`);
        const comentario = textarea?.value || "";

        texto += `${i.label}\n`;
        texto += `Revisado: ${estado}\n`;
        texto += `Comentarios:\n${comentario}\n`;
    });

    texto += `OBSERVACIONES:\n${observaciones}\n\n`;

    texto += `NOMBRE DEL TECNICO:\n${tecnico}\n`;

    const blob = new Blob([texto], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${folio}_${licencia}.txt`.replace(/\s+/g, "_");
    a.click();
});
