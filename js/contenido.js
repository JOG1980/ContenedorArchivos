$(function () {
  initFuncionesGenerales();
  initJSTree();
  initButtonsOn();

  // inicial

  cargarContenido("");

  let rol_id = $("#hd_rol_id").val();

  if (rol_id == "1") {
    initCanvasToDragAndDrop();
    initMenuContenedor();
    initDataTableUsuarios();
  }
  if (rol_id == "2") {
    initCanvasToDragAndDrop();
    initMenuContenedor();
  }
  //ocultamos la animacion de carga
  loader(false);
});

//funcion de la animacion del cargador ---------------------------------------------------------------
function loader(show) {
  if (show) $("#wait").css("display", "block");
  else $("#wait").css("display", "none");
}

//inicializamos el arbol---------------------------------------------------------------------------------
function initJSTree() {
  $("#jstree")
    .jstree({
      core: {
        multiple: false,
        // data: JSON.parse(contenido_tree)
      },
    })
    //inicializa abierto el primer nivel de items
    // on('ready.jstree', function () {
    //     let tree = $(this).jstree(true);
    //     tree.get_container().find('> ul > li').each(function () {
    //         tree.open_node(this);
    //     });
    // })
    //define que el nodo abra cuando es seleccionado el nombre del itemen el arbol
    .on("select_node.jstree", function (e, data) {
      $(this).jstree("open_node", data.node);
    })
    //se ejecuta cuando el nodo tiene un cambio de estado
    //cargamos el contenido de la ruta seleccionada
    .on("changed.jstree", function (e, data) {
      if (data.selected.length) {
        let nodeId = data.selected[0]; // ID del nodo seleccionado
        let nodeData = data.instance.get_node(nodeId); // Obtiene todos los datos del nodo
        //console.log("Nodo seleccionado:", nodeData);

        // Llama a una función para construir la ruta
        //let ruta = 'contenido\\' + construirRutaJSTreePorNodeId(nodeId, data.instance);
        let ruta_busqueda =
          "\\" + construirRutaJSTreePorNodeId(nodeId, data.instance);

        $("#hd_ruta_actual").val(ruta_busqueda);
        //console.log("Ruta generada:", ruta);
        cargarContenido(ruta_busqueda);
      }
    });

  //cargamos por primera vez el jstree
  //let ruta_actual = $("#hd_ruta_actual").val();
  cargarJSTree();
}

//--Cargar arbol de carpetas --------------------------------------------------------
function cargarJSTree() {
  loader(true);
  const obj = new Object();
  //obj.ruta = ruta_actual;
  let obj_json = JSON.stringify(obj);
  $.ajax({
    type: "POST",
    //url: "/getCarpetas.php",
    //url: '/index.php?controller=usuario&action=guardar',
    url: "?controller=contenido&action=getCarpetas",
    async: false, // llamada de tipo asincrona
    cache: false,
    //data: $(this).serialize(),
    dataType: "text", // el tipo de información que se espera de respuesta
    data: { datos: obj_json },
    success: function (data, status, xhr) {
      //(response)
      let obj = JSON.parse(data);
      let items = obj.items;

      //actuaizamos los datos del jstree
      let jstree = $("#jstree").jstree(true);

      jstree.settings.core.data = items;
      jstree.refresh();

      //ocultamos el loader
      loader(false);
    },
    error: function (jqXhr, textStatus, errorMessage) {
      //$("#my_id1").append('Error' + errorMessage);
      alert("Error: " + errorMessage);
      loader(false);
    },
    // código a ejecutar sin importar si la petición falló o no
    complete: function (xhr, status) {
      //alert('COMPLETO');
      //ocultamos la animacion de carga
      loader(false);
    },
  });
} //end

//construye la ruta (de reversa) de el nodo seleccionado ---------------------------------------------
function construirRutaJSTreePorNodeId(nodeId, jstreeInstance) {
  let ruta = [];
  let currentNode = jstreeInstance.get_node(nodeId);

  // Mientras no sea el nodo raíz (o el ID padre sea '0' o null)
  while (currentNode && currentNode.parent && currentNode.parent !== "#") {
    ruta.push(currentNode.text); // Añade el nombre del nodo actual
    currentNode = jstreeInstance.get_node(currentNode.parent); // Sube al padre
  }
  if (currentNode) {
    ruta.push(currentNode.text); // Añade la raíz
  }

  // Invierte el array y une con el separador deseado (ej. '/')
  //return ruta.reverse().join('/');
  return ruta.reverse().join("\\");
}

//inicializa loa DATATABLES --------------------------------------------------------------------------

//inicializa dattables de los items en detalle-----
//esta se debe invocar todas las veces ya que se crea y se destruye bajo demanda
function initDataTable() {
  //tabla de items en vista detalles --------
  $("#table_items_view").DataTable({
    paging: false,
    info: false,
    lengthChange: false,
    searching: false,
    language: {
      emptyTable: "No hay archivos",
    },
    autoWidth: false,
    /* columnDefs: [
      { width: "40px", targets: 0 },
      { width: "300px", targets: 2 },
      { width: "180px", targets: [3, 4, 5] },
    ],*/
  }); //datatable_es-ES
}

//inicializa datables de los usuarios -------------
//esta solo se llama una vez ya que siempre existe desde el inicio de la pagiva como elemento estatico
function initDataTableUsuarios() {
  //tabla de lista de usuarios
  $("#config_table_users").DataTable({
    paging: false,
    info: false,
    lengthChange: false,
    searching: false,
    language: {
      emptyTable: "No hay archivos",
    },
    autoWidth: false,
    columnDefs: [{ orderable: false, targets: 8 }],
  }); //datatable_es-ES
}

//--Cargar archivos de la ruta especificada --------------------------------------------------------
function downloadFiles(archivos) {
  if (archivos.length == 0) {
    alert("No hay archivos seleccionados.");
    return;
  }

  const obj = new Object();
  obj.archivos = archivos;
  obj.ruta_busqueda = $("#hd_ruta_actual").val(); //guardamos la ruta de archivos seleccionada

  let obj_json = JSON.stringify(obj);
  $.ajax({
    //url: "./generateDownloadFiles.php",
    url: "?controller=downloadFiles&action=generarZipFile",
    method: "POST",
    data: { datos: obj_json },
    success: function (data, status, xhr) {
      //(response)
      let obj = JSON.parse(data);
      let nombre_archivo_zip = obj.nombre_archivo_zip;
      let file_exist = obj.file_exist;

      if (file_exist == "OK") {
        //console.log("Enviado correctamente");
        window.location.href =
          "?controller=downloadFiles&action=downloadZipFile&nombre_archivo_zip=" +
          nombre_archivo_zip;
      } else {
        alert("La generacion del archivo fallo");
      }
    },
  });
} //end

//--Cargar archivos de la ruta especificada --------------------------------------------------------
function cargarContenido(ruta_busqueda) {
  loader(true);
  $("#hd_ruta_actual").val(ruta_busqueda); //guardamos la ruta de archivos seleccionada

  const obj = new Object();
  obj.ruta_busqueda = ruta_busqueda;
  let obj_json = JSON.stringify(obj);
  $.ajax({
    type: "POST",
    //url: "./getContenido.php",
    url: "?controller=contenido&action=getContenido",
    async: true, // llamada de tipo asincrona
    cache: false,
    //data: $(this).serialize(),
    dataType: "text", // el tipo de información que se espera de respuesta
    data: { datos: obj_json },
    success: function (data, status, xhr) {
      //(response)
      let obj = JSON.parse(data);
      let items = obj.items;

      let current_vista = $("#hd_vista_contenido").val();
      let contenido = "";
      let contenedor_items = $("#contenedor_items");
      if (current_vista == "iconos") {
        armarResultadosContenidoIconos(contenedor_items, items);
      } else if (current_vista == "detalles") {
        armarResultadosContenidoDetalles(contenedor_items, items);
      }

      //ajustamos los margenes del contenedor para mostrar mejor el contenido
      ajustarCSSContenedorItems(current_vista);

      //let ruta_barra = $("#hd_ruta_actual").val().replace("contenido","");
      let ruta_barra = $("#hd_ruta_actual").val();

      $("#barra_ruta").val(ruta_barra);
      //ocultamos el loader
      loader(false);
    },
    error: function (jqXhr, textStatus, errorMessage) {
      //$("#my_id1").append('Error' + errorMessage);
      alert("Error: " + errorMessage);
      loader(false);
    },
    // código a ejecutar sin importar si la petición falló o no
    complete: function (xhr, status) {
      //alert('COMPLETO');
      //ocultamos la animacion de carga
      loader(false);
    },
  });
} //end

//arma resultados en html---------------------------------------------------------------
function armarResultadosContenidoIconos(contenedor_items, items) {
  let contenido_items = "";
  let contador = 1;
  for (i = 0; i < items.length; i++) {
    //let id = items[i].id;
    let nombre = items[i].nombre;
    let tipo = items[i].tipo;

    //let nombre = items[i].nombre;
    let ruta_completa = items[i].ruta_completa;
    //ruta = ruta.replace("\\", "/");
    if (contador == 1) {
      contenido_items += "<div class='row'>";
    }

    if (tipo == "file") {
      // let size = items[i].size;
      // let fecha_creacion = items[i].fecha_creacion;
      // let fecha_modificacion = items[i].fecha_modificacion;
      let ext = items[i].ext;
      let image_name = "file_extension_" + ext + ".png";
      contenido_items +=
        " <div class='col-3'>" +
        "<div class='item_icon_view' style='display: inline-block;' id='item_" +
        i +
        "' nombre='" +
        nombre +
        "' tipo='file' >" +
        "<a href='" +
        ruta_completa +
        "' target='_blank'>" +
        "<img src='./images/32x32/" +
        image_name +
        "'/><label>" +
        nombre +
        "</label></a></div>" +
        "</div>";
    } else {
      contenido_items +=
        " <div class='col-3'>" +
        "<div class='item_icon_view mostrarContenidoCarpeta' style='display: inline-block;' id='item_" +
        i +
        "' nombre='" +
        nombre +
        "' tipo='folder' >" +
        "<a href='#'>" +
        "<img src='./images/32x32/folder.png' />" +
        "<label>" +
        nombre +
        "</label></a></div>" +
        "</div>";
    }

    contador++;
    //como el contador se incrementa se evalua con uno mas
    if (contador == 5) {
      contenido_items += "</div>";
      contador = 1;
    }
  }
  contenedor_items.html(contenido_items);
}

//esta funcion arma la estructura html para la vista de detalle ----------------------------------------------------------------------------------------------------------------------------
function armarResultadosContenidoDetalles(contenedor_items, items) {
  let contenido_items =
    "<table id='table_items_view' class='table'>" +
    "<thead  class='table-light'><tr><th><input type='checkbox' id='all_checkbox'>" +
    "</th><th>Nombre</th>" +
    "<th>Tamaño</th>" +
    "<th>Tipo</th><th>Fecha Creación</th>" +
    "<th>Fecha Modificación</th>" +
    "</tr></thead><tbody>";
  let contador = 1;
  for (i = 0; i < items.length; i++) {
    //let id = items[i].id;
    let nombre = items[i].nombre;
    let tipo = items[i].tipo;

    //let nombre = items[i].nombre;
    let ruta_completa = items[i].ruta_completa;

    if (tipo == "file") {
      let fsize = items[i].fsize;
      let mime_type = items[i].mime_type;
      let fecha_cre = items[i].fecha_cre;
      let fecha_mod = items[i].fecha_mod;
      let ext = items[i].ext;
      let image_name = "file_extension_" + ext + ".png";
      contenido_items +=
        "<tr TIPO='file'><td><input type='checkbox' name='checkbox_" +
        contador +
        "'></td>" +
        "<td>" +
        "<div class='item_icon_detail' style='display: fit-content;' id='item_" +
        i +
        "' nombre='" +
        nombre +
        "' tipo='file'>" +
        "<a href='" +
        ruta_completa +
        "' target='_blank'>" +
        "<img src='./images/32x32/" +
        image_name +
        "'/>" +
        "<label>" +
        nombre +
        "</label></a>" +
        "</div></td>" +
        "<td>" +
        fsize +
        " KB</td>" +
        "<td>" +
        mime_type +
        "</td>" +
        "<td>" +
        fecha_cre +
        "</td>" +
        "<td>" +
        fecha_mod +
        "</td>" +
        "</tr>";
    } else {
      contenido_items +=
        "<tr  TIPO='folder'><td><input type='checkbox' name='checkbox_" +
        contador +
        "'></td>" +
        "<td>" +
        "<div class='item_icon_detail mostrarContenidoCarpeta' style='display: inline-block;' id='item_" +
        i +
        "' nombre='" +
        nombre +
        "' tipo='folder'>" +
        "<a href='#'>" +
        "<img src='./images/32x32/folder.png' />" +
        "<label>" +
        nombre +
        "</label></a>" +
        "</div></td>" +
        "<td>&nbsp;</td>" +
        "<td>&nbsp;</td>" +
        "<td>&nbsp;</td>" +
        "<td>&nbsp;</td>" +
        "</tr>";
    }

    contador++;
  }

  contenido_items += "</tbody></table>";
  contenedor_items.html(contenido_items);
  initDataTable();
}

//actualiza el elemento del arbol seleccionado ---------------------------------------------
function actualizarElementoArbolPorSeleccion(texto) {
  //texto = texto.replace("contenido\\", "");
  //texto = texto.replace(/contenido\\/, "");
  let id = obtenerIdPorRutaTexto("jstree", texto);
  // $('#jstree').jstree(true).close_all();
  $("#jstree").jstree(true).deselect_all(); //deseleccionamos todos los nodos del arbol
  $("#jstree").jstree(true).select_node(id); //seleccionamos el nodo correspondiente al nivel de archivos
}

//BOTONES ON ------------------------------------------------------------------------
//Etas funciones son ocupadas para elementos que se generan dinamicamente despues de la carga del ready,
//por ejemplo cuando se generan nuevos elementos de botones y se necesita ligar un evento

function initButtonsOn() {
  //esta funcion carga el contenido de una carpeta del div principal -----
  $(document).on("click", ".mostrarContenidoCarpeta", function () {
    let nombre_folder = $(this).attr("nombre");
    //let tree_id = $(this).attr('TREE_ID');
    let ruta_actual = $("#hd_ruta_actual").val();
    let ruta_busqueda = ruta_actual + "\\" + nombre_folder;
    actualizarElementoArbolPorSeleccion(nombre_folder);
    //cargamos el nuevo contenido
    cargarContenido(ruta_busqueda);
  });

  // $(document).on("click", "#btn_cargar_carpetas", function () {
  //   let rura_carpeta_contenedor = $("#hd_ruta_contenedor").val();

  //   cargarArbolCarpetas(rura_carpeta_contenedor);
  // });

  //boton inicio --------
  $(document).on("click", "#btn_home_file", function (event) {
    $("#hd_ruta_actual").val("");
    cargarContenido("");
    $("#jstree").jstree(true).close_all();
    $("#jstree").jstree(true).deselect_all(); //deseleccionamos todos los nodos del arbol
  });

  //boton Expandir y contaer folders --------
  $(document).on("click", "#btn_folders_show", function (event) {
    var tree = $("#jstree").jstree(true);
    //buscamos si hay nodos abiertos
    let hay_nodos_abiertos = false;
    tree.get_json("#", { flat: true }).forEach(function (node) {
      if (node.state && node.state.opened) {
        hay_nodos_abiertos = true;
      }
    });
    //si hay algun nodo abierto, los cerramos
    if (hay_nodos_abiertos) {
      tree.close_all();
      tree.deselect_all();
      //cargarContenido('contenido');
    } else {
      //si no hay nada abierto, los abrimos
      tree.open_all();
    }
  });

  //boton vista icono-----
  $(document).on("click", "#btn_view_icons", function (event) {
    $("#hd_vista_contenido").val("iconos");
    let ruta_busqueda = $("#hd_ruta_actual").val();
    cargarContenido(ruta_busqueda);
  });

  //boton vista detalles-----
  $(document).on("click", "#btn_view_details", function (event) {
    $("#hd_vista_contenido").val("detalles");
    let ruta_busqueda = $("#hd_ruta_actual").val();
    cargarContenido(ruta_busqueda);
  });

  //subir de nivel-----
  $(document).on("click", "#btn_up_level", function (event) {
    let ruta_actual = $("#hd_ruta_actual").val();
    let pos = ruta_actual.lastIndexOf("\\");

    if (pos >= 0) {
      let ruta_up = ruta_actual.substring(0, pos);

      $("#hd_ruta_actual").val(ruta_up);

      actualizarElementoArbolPorSeleccion(ruta_up);
      cargarContenido(ruta_up);
    }
  });

  //boton vista detalles---------------------------------
  $(document).on("click", "#btn_download_file", function (event) {
    let archivos = [];
    $('input[name^="checkbox_"]:checked').each(function () {
      let archivo = $(this).parent().parent().find("div").attr("nombre");

      archivos.push(archivo); //agregamos en el arreglo la ruta cada checkbox seleccionado
    });

    downloadFiles(archivos);
  });

  //boton configuracion usuario -----------------------------------------------------------
  $(document).on("click", "#btn_config_user", function (event) {
    cargarUsuarios();
  });

  //boton configuracion general -----------------------------------------------------------
  $(document).on("click", "#btn_config", function (event) {
    cargarConfiguracion();
  });

  //boton salir de la session -----------------------------------------------------------
  $(document).on("click", "#btn_logout", function (event) {
    alert("Salir");
  });

  //chbox de todos los checkbox ----------------------------------------------------------------------------
  $(document).on("change", "#all_checkbox", function () {
    if ($(this).is(":checked")) {
      $("input[name^='checkbox_']").prop("checked", this.checked);
    } else {
      $("input[name^='checkbox_']").prop("checked", "");
    }
  });

  //funciones del menu contextual (boton derecho del mouse) -------------------------------------------------
  $(document).on(
    "click",
    "#btn_folder_add , #btn_folder_delete , #btn_folder_rename , #btn_file_delete , #btn_file_rename",
    function (e) {
      let ruta_actual = $("#hd_ruta_actual").val();
      //datos del item referenciado
      let id_item_seleccionado = $("#hd_item_seleccionado").val();
      let item = $("#" + id_item_seleccionado);
      let nombre_item = item.attr("nombre");
      let tipo_id = $(this).attr("id"); //tipo del boton del menu
      //alert($(this).attr("id") + " --- " + nombre_item_seleccionado);
      let tipo_item = tipo_id.substring(4);

      if (tipo_item == "folder_add") {
        administrarContenido("folder_add", ruta_actual, nombre_item);
      } else if (tipo_item == "folder_delete") {
        if (
          confirm("¿Seguro que deseas eliminar la carpeta " + nombre_item + "?")
        ) {
          administrarContenido("folder_delete", ruta_actual, nombre_item);
        }
      } else if (tipo_item == "folder_rename") {
        //removemos la funcion de click para que no se active durante la edicion del nombre
        item.removeClass("mostrarContenidoCarpeta");
        let label = item.find("label");
        let l_nombre = label.text();

        //let a_ref = item.find("a");
        //a_ref.removeAttr("href");

        label.replaceWith(
          "<input type='text' id='editing_name' value='" +
            l_nombre +
            "' last_value='" +
            l_nombre +
            "'/>",
        );
        $("#editing_name").focus();
      } else if (tipo_item == "file_delete") {
        if (
          confirm("¿Seguro que deseas eliminar el archivo " + nombre_item + "?")
        ) {
          administrarContenido("file_delete", ruta_actual, nombre_item);
        }
      } else if (tipo_item == "file_rename") {
        item.find("a").removeAttr("href"); //removemos la referencia del link para que no se active durante la edicion del nombre
        let label = item.find("label");
        let l_nombre = label.text();

        label.replaceWith(
          "<input type='text' id='editing_name' value='" +
            l_nombre +
            "' last_value='" +
            l_nombre +
            "'/>",
        );
        $("#editing_name").focus();
      }
    }, //end function
  ); //end on

  //detectar click en todo el documento -----------------------------------------
  $(document).on("click", function (e) {
    //si el que hace el clic es un elemento editado
    //si exiuste al menos un elemento
    if ($("#editing_name").length) {
      let focus = $("#editing_name").is(":focus");
      if (!focus) {
        let ruta_actual = $("#hd_ruta_actual").val();
        let id_item_seleccionado = $("#hd_item_seleccionado").val();
        let item = $("#" + id_item_seleccionado);
        let nombre_item = item.attr("nombre");
        let editing_name = $("#editing_name").val();
        administrarContenido(
          "folder_file_rename",
          ruta_actual,
          nombre_item,
          editing_name,
        );
      }
    }
  }); //end keydown todo el documento

  //detectar teclado en todo el documento -----------------------------------------
  $(document).on("keydown", function (e) {
    if (e.key === "Enter") {
      //si existe un valor diferente de indefinido de un nombre editado
      if ($("#editing_name").length) {
        let ruta_actual = $("#hd_ruta_actual").val();
        let id_item_seleccionado = $("#hd_item_seleccionado").val();
        let item = $("#" + id_item_seleccionado);
        let nombre_item = item.attr("nombre");
        let editing_name = $("#editing_name").val();
        administrarContenido(
          "folder_file_rename",
          ruta_actual,
          nombre_item,
          editing_name,
        );
      }
    }
  }); //end keydown todo el documento
} //fin initButtons

//obtenemos  la ruta de carpetas de un nodo del arbol ------------------------------------------------------------
function obtenerIdPorRutaTexto(treeId, ruta) {
  //remplazamos la primera ocurrencia de \\ ya que al hacer el split si existe este caracter
  // lo identifica como un elemento mas del arreglo al inicio
  ruta = ruta.replace("\\", "");

  const tree = $("#" + treeId).jstree(true);
  const partes = ruta.split("\\").map((p) => p.trim());
  let nodoActual = "#"; // raíz
  for (let texto of partes) {
    let hijos = tree.get_children_dom(nodoActual);
    let encontrado = null;

    hijos.each(function () {
      const node = tree.get_node(this);
      if (node.text === texto) {
        encontrado = node.id;
        return false;
      }
    });

    if (!encontrado) return null;
    nodoActual = encontrado;
  }

  return nodoActual;
}

//inicializamos la zona de recepcion del drag & drop de archivos ---------------------------------------------------
function initCanvasToDragAndDrop() {
  //const canvas = document.getElementById("myCanvas");
  const canvas = document.getElementById("contenedor_items"); //al parecer no funciona con jquery

  //const canvas = $("#contenedor_items");
  let archivo = null;

  // Permitir drop
  canvas.addEventListener("dragover", (e) => e.preventDefault());

  canvas.addEventListener("drop", (e) => {
    e.preventDefault();
    let archivos = e.dataTransfer.files;

    // for (let archivo of archivos) {
    //   if (!archivo) return;
    //   enviarArchivoServidor(archivo);
    // }
    enviarArchivoServidor(archivos);

    //recargamos la vista
    // let ruta_busqueda = $("#hd_ruta_actual").val();
    // cargarContenido(ruta_busqueda);
  });
}

// Enviar al backend (servidor) --------------------------------------------------------------------------------------
function enviarArchivoServidor(archivos) {
  let contador = 0;

  ruta_destino = $("#hd_ruta_actual").val(); //guardamos la ruta de archivos seleccionada

  const formData = new FormData();
  //formData.append("archivo", archivo);
  formData.append("ruta_destino", ruta_destino);
  for (let archivo of archivos) {
    let nombre_archivo = "archivo" + contador;
    formData.append(nombre_archivo, archivo);
    contador++;
  }

  //fetch("upload.php", {
  //"?controller=downloadfiles&action=downloadZipFile&nombre_archivo_zip=" +
  fetch("?controller=uploadFiles", {
    method: "POST",
    body: formData,
  })
    // .then((r) => r.json())
    // .then((resp) => console.log(resp))
    //se recive  como dato json desde el servidor
    .then((files_upload_ok) => {
      //console.log(files_upload_ok);
      //se actualiza el contenido
      let ruta_busqueda = $("#hd_ruta_actual").val();
      cargarContenido(ruta_busqueda);
    })
    .catch((err) => console.error(err));
}

//OTRAS FUNCIONES ---------------------------------------------------------------------------------------------------------------------------------

//ajustamos los margenes del contenedor para mostrar mejor el contenido
function ajustarCSSContenedorItems(current_vista) {
  if (current_vista == "iconos") {
    $("#contenedor_items").addClass("contenedor_items_icons");
    $("#contenedor_items").removeClass("contenedor_items_details");
  } else {
    $("#contenedor_items").addClass("contenedor_items_details");
    $("#contenedor_items").removeClass("contenedor_items_icons");
  }
}

//funcion click en toda la pagina --------------------------------------------------------------------------------------------------
function initFuncionesGenerales() {
  $(document).on("click", function (e) {
    // console.log('Click en la página');
    console.log("Elemento clickeado:", e.target);
    ocultarMenuContenedor();
  });
}

//inicializamos los menus contextuales ------------------------------------------------------------------------------------------------
function initMenuContenedor() {
  const menu_contenedor = document.getElementById("menu_contenedor");

  //se capturan los eventos del boton derecho delmouse para los items y para el contenedor
  $(document).on(
    "contextmenu",
    "#contenedor_items, .item_icon_view, .item_icon_detail",
    function (e) {
      //si ya se hizo un click con el boton derecho
      $is_item_prev_click_derecho = $("#hd_item_prev_click_derecho").val();

      if ($is_item_prev_click_derecho == "false") {
        e.preventDefault(); // evita el menú contextual del navegador
        //alert("Clic derecho detectado item"+ $(this).attr('nombre'));
        let tipo = $(this).attr("tipo");
        menu_contenedor.style.left = e.clientX + "px";
        menu_contenedor.style.top = e.clientY + "px";

        //obtenemos la ruta para saber a quien se hizo clic
        // let nombre_item = $(this).attr("nombre");
        // $("#hd_item_seleccionado").val(nombre_item);

        //si hay algun item seleccionado, lo deseleccionamos---

        if ($("#editing_name").length) {
          let nom = $("#editing_name").attr("last_value");
          $("#editing_name").replaceWith("<label>" + nom + "</label>");
        }

        let id_item = $(this).prop("id");
        $("#hd_item_seleccionado").val(id_item);

        //$("#hd_ruta_actual").val(ruta);

        //mostramos el menu del boton derecho del mouse
        mostrarMenuContenedor(tipo);

        if (tipo == "file" || tipo == "folder")
          $("#hd_item_prev_click_derecho").val("true");
      } else {
        $("#hd_item_prev_click_derecho").val("false");
      }
    },
  );
}

function mostrarMenuContenedor(tipo) {
  if (tipo == "file") {
    $("#btn_folder_add").parent().css("display", "none");
    $("#btn_folder_delete").parent().css("display", "none");
    $("#btn_folder_rename").parent().css("display", "none");
    $("#btn_file_delete").parent().css("display", "block");
    $("#btn_file_rename").parent().css("display", "block");
  } else if (tipo == "folder") {
    $("#btn_folder_add").parent().css("display", "none");
    $("#btn_folder_delete").parent().css("display", "block");
    $("#btn_folder_rename").parent().css("display", "block");
    $("#btn_file_delete").parent().css("display", "none");
    $("#btn_file_rename").parent().css("display", "none");
  } else {
    $("#btn_folder_add").parent().css("display", "block");
    $("#btn_folder_delete").parent().css("display", "none");
    $("#btn_folder_rename").parent().css("display", "none");
    $("#btn_file_delete").parent().css("display", "none");
    $("#btn_file_rename").parent().css("display", "none");
  }

  $("#menu_contenedor").css("display", "block");
}

function ocultarMenuContenedor() {
  $("#menu_contenedor").css("display", "none");
}

//funcion fetch para administrar el contenido d elos archivos ----------------------------------
async function administrarContenido(
  tipo_item,
  ruta_actual,
  nombre_item_seleccionado,
  nuevo_nombre,
) {
  try {
    const response = await fetch(
      //"?controller=administrarArchivos&action=addFolder",
      "?controller=administrarArchivos&action=" + tipo_item,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tipo_item: tipo_item,
          ruta_actual: ruta_actual,
          nombre_item_seleccionado: nombre_item_seleccionado,
          nuevo_nombre: nuevo_nombre,
        }),
      },
    );

    if (!response.ok) {
      throw new Error("Error en la petición");
    }

    const data = await response.json();
    //const data = await response.text();

    if (!data.estado) {
      let mensaje = "";
      if (data.operacion == "deleteFolder") {
        mensaje = 'Error al borrar la carpeta "' + data.folder + '"';
      }
      alert(mensaje);
    }
    // let textContent = JSON.stringify(data, null, 2);
    // alert(data["operacion"]);
    // alert(data.estado);
    //recargamos el contenido para actualizar los cambios
    let ruta_busqueda = $("#hd_ruta_actual").val();

    //como se alteraron elementos hay que cargar de nuevo el arbol de carpetas de la izquierda
    cargarJSTree();
    cargarContenido(ruta_busqueda);
  } catch (error) {
    console.error("Error:", error);
  }
}

//funcion de carga de usuarios en el modal de configuracion de usuarios------------------------------------------------------------------
async function cargarUsuarios() {
  try {
    const response = await fetch("?controller=usuarios&action=obtener", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Error en la petición");
    }

    const data = await response.json();
    //const data = await response.text();

    let contenido_usuarios = "";
    let usuarios = data.registros;
    if (usuarios.length > 0) {
      for (i = 0; i < usuarios.length; i++) {
        //let id = items[i].id;
        let id = usuarios[i].id;
        let nombre = usuarios[i].nombre;
        let username = usuarios[i].username;
        let password = usuarios[i].password;
        let email = usuarios[i].email;
        let ip = usuarios[i].ip;
        let rol_id = usuarios[i].rol_id;
        let nivel_inicial = usuarios[i].nivel_inicial;
        contenido_usuarios += "<tr id=" + id + ">";
        contenido_usuarios += "<td>" + (i + 1) + "</td>";
        contenido_usuarios += "<td>" + nombre + "</td>";
        contenido_usuarios += "<td>" + username + "</td>";
        contenido_usuarios += "<td>" + password + "</td>";
        contenido_usuarios += "<td>" + email + "</td>";
        contenido_usuarios += "<td>" + ip + "</td>";
        contenido_usuarios += "<td>" + rol_id + "</td>";
        contenido_usuarios += "<td>" + nivel_inicial + "</td>";
        contenido_usuarios +=
          "<td>" +
          "<button class='btn my_btn btn_editar_usuario' title='Editar usuario'><img src='./images/16x16/pencil.png' /></button>" +
          "<button class='btn my_btn btn_borrar_usuario' title='Borrar usuario'><img src='./images/16x16/cross.png' /></button>" +
          "</td>";
        contenido_usuarios += "</tr>";
      }
    }

    $("#config_table_users tbody").html(contenido_usuarios);

    //inicializa el datatable de los usuario
    //initDataTableUsuarios();
    //var tabla = $("#config_table_users").DataTable();
    //tabla.draw();

    $("#configUserModal").modal("show");
  } catch (error) {
    console.error("Error:", error);
  }
}

//funcion de carga de usuarios en el modal de configuracion de usuarios------------------------------------------------------------------
function cargarConfiguracion() {
  $("#configModal").modal("show");
}

//--OTRAS FUNCIONES ----------------------------------------------------------------------------------
function ajustarImagenTipoArchivo(nombre_imagen) {
  let extenciones_ivalidas = ["xlsx", "csv"];
  let pos = nombre_imagen.lastIndexOf(".");
  let nombre = nombre_imagen.substring(0, pos);
}
