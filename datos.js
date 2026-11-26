/* Datos de la portada de Abiel.
   Los enlaces de WhatsApp van escritos en index.html (funcionan sin JS); aquí solo queda el ritmo de las animaciones. */
window.ABIEL = {
  telefono: "51913412590",
  // Segundos que se queda cada ejemplo de la primera pantalla antes de pasar al siguiente
  rotacionSeg: 8,
  // Orden de los ejemplos de la primera pantalla (data-escena en index.html)
  escenas: ["inmo", "clin", "trans", "movi"],
  // Texto de los estados iniciales que luego cambian solos
  textoInicial: { clin: "Por confirmar", movi: "Por recoger" }
};
