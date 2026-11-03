
//extensiones
/*lista_extensiones = {
  "docx":"doc",
  "csv":"xls",
  "xlsx":"xls",
}*/

//funcion ready------------------
$(function () {
  initFuncionesGenerales();
  initJSTree();
  initButtonsOn();

  //initDataTable();//esta se manda llamar despues de que se genera la vista

  intModalDraggable(); //hace los modals draggables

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
    autoWidth: true,
    columnDefs: [
      { orderable: false, targets: 0 /* quitamos el sortable de la columna del checkbox*/ },
      //{ targets: [2], visible: false},
      // { width: "40px", targets: 0 },
      // { width: "300px", targets: 2 },
      // { width: "180px", targets: [3, 4, 5] },
    ],
  }); //datatable_es-ES


  /*Para todos los datatables ************************************************************************/
//$("#table_items_view thead th").css({"position":"relative", "padding-right":"30px !important","border":"1px solid red"});

//$("#table_items_view thead th::before").css({"position":"absolute !important", "right": "5px !important", "left": "auto !important","color":"blue"});
//$("#table_items_view thead th::after").css({"position":"absolute !important", "right": "5px !important", "left": "auto !important","color":"green"});

//$("#table_items_view thead th::before").css("color","red");

}

//inicializa datables de los usuarios -------------
//esta solo se llama una vez ya que siempre existe desde el inicio de la pagiva como elemento estatico
function initDataTableUsuarios() {

  //tabla de lista de usuarios
  datatable_usuarios = $("#config_table_users").DataTable({
    paging: false,
    info: false,
    lengthChange: false,
    searching: false,
    language: {
      emptyTable: "No hay archivos",
    },
    autoWidth: false,
    columnDefs: [
      { width: "auto", targets: 7 },
      { visible: false, targets: [0,7]}, //hace invisibles los campos numero de registro
      { orderable: false, targets: 10 }],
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
      //cambiamos la extension por si no se encuentra
      ext = cambiarExtensionTipoArchivo(ext);
      let image_name = "file_extension_" + ext + ".png";
      /*contenido_items +=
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
        "'/><label style='display: inline-block; vertical-align: middle; padding-left: 3px;'>" +
          modificarTextoConEspacios(nombre) +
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
        "<label style='display: inline-block; vertical-align: middle; padding-left: 3px;'>" +
          modificarTextoConEspacios(nombre) +
        "</label></a></div>" +
        "</div>";
    }*/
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
        "<div style='display: flex; gap: 1px; align-items: flex-start;'>" +
        "<div>"+
        "<img src='./images/32x32/" +
        image_name +
        "'/></div>"+
        "<div><label style='display: inline-block; vertical-align: top; padding-left: 3px;'>" +
          nombre +
        "</label></div></div></a></div>" +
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
         "<div style='display: flex; gap: 1px; align-items: flex-start;'>" +
        "<div>"+
        "<img src='./images/32x32/folder.png' /></div>" +
        "<div><label style='display: inline-block; vertical-align: middle; padding-left: 3px;'>" +
          nombre +
        "</label></div></div></a></div>" +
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
    "<thead  class='table-light'>"+
    "<tr>"+
    "<th><input type='checkbox' id='all_checkbox'></th>"+
    "<th>Nombre</th>" +
    "<th>Tamaño</th>" +
    "<th>Tipo</th>"+
    "<th>Fecha Creación</th>" +
    "<th>Fecha Modificación</th>" +
    "</tr></thead>" +
    "<tbody>";
  let contador = 1;
  for (i = 0; i < items.length; i++) {
    //let id = items[i].id;
    let nombre = items[i].nombre;
    let tipo = items[i].tipo;

    let fecha_cre = items[i].fecha_cre;
    let fecha_mod = items[i].fecha_mod;
      
    //let nombre = items[i].nombre;
    let ruta_completa = items[i].ruta_completa;

    if (tipo == "file") {
      let fsize = items[i].fsize;
      let mime_type = items[i].mime_type;
      //let fecha_cre = items[i].fecha_cre;
      //let fecha_mod = items[i].fecha_mod;
      let ext = items[i].ext;
      //cambiamos la extension por si no se encuentra
      ext = cambiarExtensionTipoArchivo(ext);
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
        "<div style='display: flex; gap: 5px; align-items: flex-start;'>"+
        "<div><img src='./images/32x32/" +
        image_name +
        "'/></div><div>" +
        "<label>" +
        nombre +
        "</label></div></div></a>" +
        "</div></td>" +
        "<td>" +
        fsize +
        " KB</td>" +
        "<td>" +
        mime_type +
        "</td>" +
        "<td><label>" +
        fecha_cre +
        "</label></td>" +
        "<td><label>" +
        fecha_mod +
        "</label></td>" +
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
        "<div style='display: flex; gap: 3px; align-items: flex-start;'><div>" +
        "<img src='./images/32x32/folder.png' />" +
        "</div><div>"+
        "<label>" +
        nombre +
        "</label></div></div></a>" +
        "</div></td>" +
        "<td>&nbsp;</td>" +
        "<td>&nbsp;</td>" +
        "<td><label>"+fecha_cre+"</label></td>" +
        "<td><label>"+fecha_mod+"</label></td>" +
        "</tr>";

    }

    contador++;
  }

  contenido_items += "</tbody></table>";
  contenedor_items.html(contenido_items);
  
  //pintamos el datatable cada ves que visdualizamos por detalles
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




  //boton cargar configuracion usuario -----------------------------------------------------------
  $(document).on("click", "#btn_config_list_users", function (event) {
    cargarListaUsuarios();
    cargarRutasNivel();//carga los datos actualizados d elas rutas de novel para cuando se asignen a los usuarios
  });


  //boton cargar configuracion usuario -----------------------------------------------------------
  $(document).on("click", "#btn_config_user_ejecutar_accion", function (event) {
     let usuario_accion = $("#hd_usuario_accion_seleccionada").val();
      
    let usuario_id = $("#hd_usuario_seleccionado").val();
    let nombre_usuario = $("#tb_config_user_nombre_usuario").val();
    let username = $("#tb_config_user_username").val();
    let password = $("#tb_config_user_password").val();
    let email = $("#tb_config_user_email").val();
    let direccion_ip = $("#tb_config_user_direccion_ip").val();
    let rol_id = $("#select_config_user_rol").val();
    let nivel_inicial = $("#tb_config_user_nivel_inicial").val();

      accionUsuario(usuario_accion, usuario_id, nombre_usuario, username, password, email, direccion_ip, rol_id, nivel_inicial);

  });

  //boton cargar lista de  configuracion usuario -----------------------------------------------------------
  $(document).on("click", "#btn_agregar_usuario", function (event) {
    //cargarListaUsuarios();
    mostrarModalAgregarUsuario();
    //alert("agregar usuarios");
  });

  
  //esta funcion es para editar el usuario seleccioando -----
  $(document).on("click", ".btn_editar_usuario", function () {

     const renglon = $(this).parent().parent();//apuntamos al renglos
    //esto se ocupa para componentes sin datatable ---
   
    // let num = renglon.find('td:nth-child(1)').text(); //es el numero de renglin en la tabla, lo ocupamos despues para obtener datos
    // let nombre_usuario = renglon.find('td:nth-child(2)').text();
    // let username = renglon.find('td:nth-child(3)').text();
    // let password = renglon.find('td:nth-child(4)').text();
    // let email = renglon.find('td:nth-child(5)').text();
    // let ip = renglon.find('td:nth-child(6)').text();
    // let rol_id = renglon.find('td:nth-child(7)').text("rol_id");
    // let nombre_rol = renglon.find('td:nth-child(7)').text();
    // let nivel_inicial = renglon.find('td:nth-child(8)').text();


    //es el numero de renglin en la tabla, lo ocupamos despues para obtener datos
    let num = renglon.find('td:nth-child(1)').text() -1; 

    //**IMPORTANTE********/
    //para componentes con datatable es con el api de datatable
     datatable_usuarios = $("#config_table_users").DataTable();
    //referenciamos el numero de renglon para poder accesar a los datos desde las funciones de la api de datatable
    let fila = datatable_usuarios.row(num);
    let datos = fila.data();
    let usuario_id = datos[0]; //el id 0 es la columna oculta con el id del registro, pa posicion 1 es el contador de renglon
    let num_reg = datos[1];
    let nombre_usuario = datos[2];
    let username = datos[3];
    let password = datos[4];
    let email = datos[5];
    let ip = datos[6];
    let rol_id = datos[7];
    let nombre_rol = datos[8];
    let nivel_inicial = datos[9];

    mostrarModalEditarUsuario(usuario_id, nombre_usuario, username, password, email, ip, rol_id, nivel_inicial);
  });

  //esta funcion es para borrar el usuario seleccioando -----
  $(document).on("click", ".btn_borrar_usuario", function () {
    const renglon = $(this).parent().parent();//apuntamos al renglos
    //es el numero de renglin en la tabla, lo ocupamos despues para obtener datos
    let num = renglon.find('td:nth-child(1)').text() -1; 
    //para componentes con datatable es con el api de datatable
     datatable_usuarios = $("#config_table_users").DataTable();
    //referenciamos el numero de renglon para poder accesar a los datos desde las funciones de la api de datatable
    let fila = datatable_usuarios.row(num);
    let datos = fila.data();
    let usuario_id = datos[0]; //el id 0 es la columna oculta con el id del registro, pa posicion 1 es el contador de renglon
    let num_reg = datos[1];
    let nombre_usuario = datos[2];
    let username = datos[3];
    let password = datos[4];
    let email = datos[5];
    let ip = datos[6];
    let rol_id = datos[7];
    let nombre_rol = datos[8];
    let nivel_inicial = datos[9];
    mostrarModalBorrarUsuario(usuario_id, nombre_usuario, username, password, email, ip, rol_id, nivel_inicial);
  });


  //boton configuracion general -----------------------------------------------------------
  $(document).on("click", "#btn_config", function (event) {
    cargarConfiguracion();
  });

  //boton cargar configuracion usuario -----------------------------------------------------------
  $(document).on("click", "#btn_config_guardar", function (event) {
    guardarConfiguracion();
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

//Esta funcion vuelve draggabkles los modals 20260729 --------------------------------------------------
function intModalDraggable() {
  let dragging = false;
  let x = 0;
  let y = 0;
  $(".modal-header").css("cursor", "move");
  $(".modal-header").on("mousedown", function (e) {
    const dialog = $(this).closest(".modal-dialog");
    dragging = true;
    let ancho =  dialog.css("width"); //obtenemos el ancho para poderlo asignar despues
    x = e.clientX - dialog.offset().left;
    y = e.clientY - dialog.offset().top;
    dialog.css({
      position: "fixed",
      margin: 0,
      left: e.clientX - x,
      top: e.clientY - y,
      width: ancho
    });
    $(document).on("mousemove.drag", function (e) {
      if (!dragging) return;
      dialog.css({
        left: e.clientX - x,
        top: e.clientY - y
      });
    });
  });
  $(document).on("mouseup", function () {
    dragging = false;
    $(document).off("mousemove.drag");
  });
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


//***************************************************************************************************************************** */
// FUNCIONES DE USUARIOS
//***************************************************************************************************************************** */
//funcion de carga de usuarios en el modal de configuracion de usuarios------------------------------------------------------------------
async function cargarListaUsuarios() {
  try {
    //ejrcutar cargador
    loader(true);

    const response = await fetch("?controller=usuarios&action=obtener", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Error en la petición");
    }

    const data = await response.json();
    //const data = await response.text();
//alert(JSON.stringify(data.registros));
    let contenido_usuarios = "";
    let usuarios = data.registros;

    $("#num_lista_usurios").text(usuarios.length);
    
    
     if (usuarios.length > 0) {

       datatable_usuarios = $("#config_table_users").DataTable();
      //limpiamos el componente datatable
      datatable_usuarios.clear();
       for (i = 0; i < usuarios.length; i++) {

        //alert(JSON.stringify(usuarios[i]));
        //let id = items[i].id;
        let id = usuarios[i].id;
        let num = i+1;
        let nombre = usuarios[i].nombre;
        let username = usuarios[i].username;
        let password = usuarios[i].password;
        let email = usuarios[i].email ?? ''; // el simbolo ??'' es que si no existe el valor (null) regresa ''
        let ip = usuarios[i].ip ?? '';
        let rol_id = usuarios[i].rol_id;
        let nombre_rol = usuarios[i].nombre_rol;
        let nivel_inicial = usuarios[i].nivel_inicial ?? '';

        
        // contenido_usuarios += "<tr id=" + id + ">";
        // contenido_usuarios += "<td>" + (i + 1) + "</td>";
        // contenido_usuarios += "<td>" + nombre + "</td>";
        // contenido_usuarios += "<td>" + username + "</td>";
        // contenido_usuarios += "<td>" + password + "</td>";
        // contenido_usuarios += "<td>" + email + "</td>";
        // contenido_usuarios += "<td>" + ip + "</td>";
        // contenido_usuarios += "<td rol_id='"+rol_id+"'>" + nombre_rol + "</td>";
        // contenido_usuarios += "<td>" + nivel_inicial + "</td>";
        // contenido_usuarios +=
        //   "<td>" +
        //   "<button class='btn my_btn btn_editar_usuario' title='Editar usuario'><img src='./images/16x16/pencil.png' /></button>" +
        //   "<button class='btn my_btn btn_borrar_usuario' title='Borrar usuario'><img src='./images/16x16/cross.png' /></button>" +
        //   "</td>";
        // contenido_usuarios += "</tr>";

        let botones_usuario = "<button class='btn my_btn btn_editar_usuario' title='Editar usuario'><img src='./images/16x16/pencil.png' /></button>";
            botones_usuario +=   "<button class='btn my_btn btn_borrar_usuario' title='Borrar usuario'><img src='./images/16x16/cross.png' /></button>";
       
        
        datatable_usuarios.row.add([
              id,
              num, 
              nombre, 
              username, 
              password,
              email, 
              ip,
              rol_id, 
              nombre_rol, 
              nivel_inicial,
              botones_usuario]);
        

       }
     }

    datatable_usuarios.draw(false);

    //$("#config_table_users tbody").html(contenido_usuarios);

    //inicializa el datatable de los usuario
    //initDataTableUsuarios();
    //var tabla = $("#config_table_users").DataTable();
    //tabla.draw();

    $("#configUserListModal").modal("show");

    //ejrcutar cargador
    loader(false);

  } catch (error) {
    console.error("Error:", error);
  }
}


//funcion de carga de usuarios en el modal de configuracion de usuarios------------------------------------------------------------------
async function accionUsuario(
        accion,
        id,
        nombre,
        username,
        password,
        email,
        ip,
        rol,
        nivel
) {


  try {
 
     const obj = new Object();
    let ejecutar = false;
 
    if(accion=='nuevo'){
      ejecutar=true;
      obj.nombre =nombre;
      obj.username =username;
      obj.password =password;
      obj.email =email;
      obj.ip =ip;
      obj.rol =rol;
      obj.nivel =nivel;
      
      
    }
    if(accion=='actualizar' ){
      ejecutar=true;
      obj.id = id;
      obj.nombre =nombre;
      obj.username =username;
      obj.password =password;
      obj.email =email;
      obj.ip =ip;
      obj.rol =rol;
      obj.nivel =nivel;
    }
    else if( accion=='borrar' ){
      ejecutar=true;
      obj.id = id;
    }
    
    //si las acciones son validas para la ejecucion
    if(ejecutar){

      //ejrcutar cargador
      loader(true);

      let obj_json = JSON.stringify(obj);

      const response = await fetch("?controller=usuarios&action="+accion, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
          },
          body: obj_json
      });

      if (!response.ok) {
        throw new Error("Error en la petición");
      }

      const data = await response.json();
      
     
      let usuarios = data.registros;

      datatable_usuarios.draw(false);

      loader(false); //ocultar cargador

      //repintamos la lista de usuarios
      cargarListaUsuarios();
      //$("#configUserListModal").modal("show");
    }//end if ejecutar

  } catch (error) {
    console.error("Error:", error);
  }//end catch

  
}



//--------------------------------------------------------------------------------------------------------------------------------
//con esta funcion mostramos el modal de configurar usuario en blanc para agregar un nuevo usuario
function mostrarModalAgregarUsuario() {

  //asignamos la seleccion seleccionada para los usuarios
  $("#hd_usuario_accion_seleccionada").val('nuevo');

  $("#tb_config_user_nombre_usuario").val('');
  $("#tb_config_user_username").val('');
  $("#tb_config_user_password").val('');
  $("#tb_config_user_email").val('');
  $("#tb_config_user_direccion_ip").val('');
  $("#select_config_user_rol").val(3);
  $("#tb_config_user_nivel_inicial").val('');

  //cambiamos encabezados de la ventanba modal
  $("#configUserModal > .modal-dialog > .modal-content > .modal-header").addClass("modal-header-config_usuarios_agregar");
  $("#configUserModal > .modal-dialog > .modal-content > .modal-header").removeClass("modal-header-config_usuarios_editar modal-header-config_usuarios_borrar");
  $("#configUserModalLabel").text("Usuario - Agregar");

  $("#configUserModal > .modal-dialog > .modal-content > .modal-body > .divs_configuracion_general").addClass("modal-header-config_usuarios_agregar");
  $("#configUserModal > .modal-dialog > .modal-content > .modal-body > .divs_configuracion_general").removeClass("modal-header-config_usuarios_editar modal-header-config_usuarios_borrar");
  
  $("#btn_config_user_ejecutar_accion").addClass("modal-header-config_usuarios_agregar");
  $("#btn_config_user_ejecutar_accion").removeClass("modal-header-config_usuarios_editar modal-header-config_usuarios_borrar");

  
  //cambiams el texto del boton
  $("#btn_config_user_ejecutar_accion").text("Guardar");

  $("#configUserModal").modal("show");
}


//--------------------------------------------------------------------------------------------------------------------------------
//con esta funcion mostramos el modal de configurar usuario en blanc para agregar un nuevo usuario
function mostrarModalEditarUsuario(id_usuario, nombre_usuario, username, password, email, direccion_ip, rol_id, nivel_inicial) {

  //asignamos la seleccion seleccionada para los usuarios
  $("#hd_usuario_accion_seleccionada").val('actualizar');
  $("#hd_usuario_seleccionado").val(id_usuario);
  
  $("#tb_config_user_nombre_usuario").val(nombre_usuario);
  $("#tb_config_user_username").val(username);
  $("#tb_config_user_password").val(password);
  $("#tb_config_user_email").val(email);
  $("#tb_config_user_direccion_ip").val(direccion_ip);
  $("#select_config_user_rol").val(rol_id);
  $("#tb_config_user_nivel_inicial").val(nivel_inicial);

  //cambiamos encabezados de la ventanba modal
  $("#configUserModal > .modal-dialog > .modal-content > .modal-header").removeClass("modal-header-config_usuarios_agregar modal-header-config_usuarios_borrar");
  $("#configUserModal > .modal-dialog > .modal-content > .modal-header").addClass("modal-header-config_usuarios_editar");
  $("#configUserModalLabel").text("Usuario - Editar");
  
  $("#configUserModal > .modal-dialog > .modal-content > .modal-body > .divs_configuracion_general").removeClass("modal-header-config_usuarios_agregar modal-header-config_usuarios_borrar");
  $("#configUserModal > .modal-dialog > .modal-content > .modal-body > .divs_configuracion_general").addClass("modal-header-config_usuarios_editar");
  
  $("#btn_config_user_ejecutar_accion").removeClass("modal-header-config_usuarios_agregar modal-header-config_usuarios_borrar");
  $("#btn_config_user_ejecutar_accion").addClass("modal-header-config_usuarios_editar");
  
  //cambiams el texto del boton
  $("#btn_config_user_ejecutar_accion").text("Actualizar");

  $("#configUserModal").modal("show");
}


//--------------------------------------------------------------------------------------------------------------------------------
//con esta funcion mostramos el modal de configurar usuario en blanc para agregar un nuevo usuario
function mostrarModalBorrarUsuario(id_usuario, nombre_usuario, username, password, email, direccion_ip, rol_id, nivel_inicial) {

  //asignamos la seleccion seleccionada para los usuarios
  $("#hd_usuario_accion_seleccionada").val('borrar');
  $("#hd_usuario_seleccionado").val(id_usuario);

  $("#tb_config_user_nombre_usuario").val(nombre_usuario);
  $("#tb_config_user_username").val(username);
  $("#tb_config_user_password").val(password);
  $("#tb_config_user_email").val(email);
  $("#tb_config_user_direccion_ip").val(direccion_ip);
  $("#select_config_user_rol").val(rol_id);
  $("#tb_config_user_nivel_inicial").val(nivel_inicial);

  //cambiamos encabezados de la ventanba modal
  $("#configUserModal > .modal-dialog > .modal-content > .modal-header").removeClass("modal-header-config_usuarios_agregar modal-header-config_usuarios_editar");
  $("#configUserModal > .modal-dialog > .modal-content > .modal-header").addClass("modal-header-config_usuarios_borrar");
  $("#configUserModalLabel").text("Usuario - Borrar");
  
  $("#configUserModal > .modal-dialog > .modal-content > .modal-body > .divs_configuracion_general").removeClass("modal-header-config_usuarios_agregar modal-header-config_usuarios_editar");
  $("#configUserModal > .modal-dialog > .modal-content > .modal-body > .divs_configuracion_general").addClass("modal-header-config_usuarios_borrar");
  
  $("#btn_config_user_ejecutar_accion").removeClass("modal-header-config_usuarios_agregar modal-header-config_usuarios_editar");
  $("#btn_config_user_ejecutar_accion").addClass("modal-header-config_usuarios_borrar");

  
  //cambiams el texto del boton
  $("#btn_config_user_ejecutar_accion").text("Borrar");
  
  $("#configUserModal").modal("show");
}

//** FUNCIONES CONFIGURACION **************************************************************************************************************************
//funcion de carga de valores de configuracion en el modal de configuracion de general------------------------------------------------------------------

async function cargarConfiguracion() {

  try {

    //ejrcutar cargador
    loader(true);

    const response = await fetch("?controller=configuracion&action=obtener", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Error en la petición");
    }

    const data = await response.json();
    //const data = await response.text();

    //textos
    $("#tb_conf_titulo_pagina").val(data.titulo_pagina);
    $("#tb_conf_titulo1").val(data.titulo1);
    $("#tb_conf_titulo2").val(data.titulo2);
    $("#tb_conf_titulo3").val(data.titulo3);

    //colores textos
    $("#tb_conf_titulo_pagina_color").val(data.titulo_pagina_color);
    $("#tb_conf_titulo1_color").val(data.titulo1_color);
    $("#tb_conf_titulo2_color").val(data.titulo2_color);
    $("#tb_conf_titulo3_color").val(data.titulo3_color);

    //sombras en el texto de los titulos
    if (data.sombras_texto == '1') {
      $("#cb_text_shadows").prop('checked', true);
    }
    else {
      $("#cb_text_shadows").prop('checked', false);
    }

   

    //canvas
    //radiobutons tipo canvas
   /* if (data.canvas_usar_background_color == '1') {
      $("#cb_canvas_usar_background_color").prop('checked', true);
    }
    else {
      $("#cb_canvas_usar_background_color").prop('checked', false);
    }

    $("#tb_conf_canvas_background_color").val(data.canvas_background_color);*/


     //radiobutons canvas
    if (data.canvas_tipo_fondo == '1') { //imagen
      $('input[name="rb_canvas_tipo_fondo"][value="1"]').prop('checked', true);
    }    
    else if (data.canvas_tipo_fondo == '2') { //color
       $('input[name="rb_canvas_tipo_fondo"][value="2"]').prop('checked', true);
    }
    else { //ninguno
      $('input[name="rb_canvas_tipo_fondo"][value="0"]').prop('checked', true);
    }
    
    $("#select_canvas_tipo_fondo_opacity").val(data.canvas_tipo_fondo_opacity);

     $("#tb_canvas_tipo_fondo_background_color").val(data.canvas_tipo_fondo_background_color);


    //radiobutons tipo contenedor
    if (data.contenedor_privado == '1') {
      $('input[name="rb_tipo_contenedor"][value="1"]').prop('checked', true);
    }
    else {
      $('input[name="rb_tipo_contenedor"][value="0"]').prop('checked', true);
    }


    $("#tb_nombre_zip").val(data.archivo_zip_nombre);
    //radiobutons tipo contenedor
    if (data.archivo_zip_agregar_fecha == '1') {
        $("#cb_zip_agregar_fecha").prop('checked', true);
    }
    else {
        $("#cb_zip_agregar_fecha").prop('checked', false);
    }


    $("#tb_smtp_ip").val(data.servidor_smtp_ip);
    $("#tb_smtp_port").val(data.servidor_smtp_port);
    $("#tb_smtp_remitente").val(data.servidor_smtp_remitente);


    $("#configModal").modal("show");

    //ejrcutar cargador
    loader(false);

  } catch (error) {
    console.error("Error:", error);
  }

}


//funcion guardar configuracion------------------------------------------------------------------
async function guardarConfiguracion() {

  const obj = new Object();

  //textos
  obj.titulo_pagina = $("#tb_conf_titulo_pagina").val();
  obj.titulo1 = $("#tb_conf_titulo1").val();
  obj.titulo2 = $("#tb_conf_titulo2").val();
  obj.titulo3 = $("#tb_conf_titulo3").val();

  //colores textos
  obj.titulo_pagina_color = $("#tb_conf_titulo_pagina_color").val();
  obj.titulo1_color = $("#tb_conf_titulo1_color").val();
  obj.titulo2_color = $("#tb_conf_titulo2_color").val();
  obj.titulo3_color = $("#tb_conf_titulo3_color").val();

  //sombras en el texto
  obj.sombras_texto =  $("#cb_text_shadows").prop('checked');

  //canvas
  //radiobutons tipo canvas
  // obj.canvas_usar_background_color = $("#cb_canvas_usar_background_color").prop('checked');//$('input[name="rb_tipo_canvas"]:checked').val();
  // obj.canvas_background_color =   $("#tb_conf_canvas_background_color").val();
  //radiobutons canvas
  obj.canvas_tipo_fondo = $('input[name="rb_canvas_tipo_fondo"]:checked').val();
  obj.canvas_tipo_fondo_opacity = $("#select_canvas_tipo_fondo_opacity").val();
  obj.canvas_tipo_fondo_background_color = $("#tb_canvas_tipo_fondo_background_color").val();

  obj.contenedor_privado = $('input[name="rb_tipo_contenedor"]:checked').val();
  obj.archivo_zip_nombre = $("#tb_nombre_zip").val();
  //obj.archivo_zip_agregar_fecha = $('input[name="rb_zip_agregar_fecha"]:checked').val();
  obj.archivo_zip_agregar_fecha =  $("#cb_zip_agregar_fecha").prop('checked');
  obj.servidor_smtp_ip = $("#tb_smtp_ip").val();
  obj.servidor_smtp_port = $("#tb_smtp_port").val();
  obj.servidor_smtp_remitente = $("#tb_smtp_remitente").val();

  let obj_json = JSON.stringify(obj);

  try {

    const response = await fetch(
      "?controller=configuracion&action=guardar",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        /*body: JSON.stringify({
          tipo_item: tipo_item,
          ruta_actual: ruta_actual,
          nombre_item_seleccionado: nombre_item_seleccionado,
          nuevo_nombre: nuevo_nombre,
        }),*/
        body: obj_json
      },
    );

    if (!response.ok) {
      throw new Error("Error en la petición");
    }

    const data = await response.json();
    //const data = await response.text();


    $("#configModal").modal("hide");
  } catch (error) {
    console.error("Error:", error);
  }

}






//funcion guardar configuracion------------------------------------------------------------------
async function cargarRutasNivel() {
  
  try {

    const response = await fetch(
      "?controller=contenido&action=getRutasNiveles",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

      },
    );

    if (!response.ok) {
      throw new Error("Error en la petición");
    }

    const data = await response.json();
    //const data = await response.text();
    $("#tb_config_user_nivel_inicial").html(data.rutasnivel);
    

    
  } catch (error) {
    console.error("Error:", error);
  }

}





//--OTRAS FUNCIONES ----------------------------------------------------------------------------------
/*function ajustarImagenTipoArchivo(nombre_imagen) {
  let extenciones_ivalidas = ["xlsx", "csv"];
  let pos = nombre_imagen.lastIndexOf(".");
  let nombre = nombre_imagen.substring(0, pos);
}*/

function cambiarExtensionTipoArchivo(ext) {
  
  let ext_sustituta = lista_extensiones[ext];

  if (typeof ext_sustituta === "undefined") 
    return ext;
  return ext_sustituta;
}

//a veces los nombres son muy largos y nevcesitamos introducir un espacio para que se haga multilinea
/*function modificarTextoConEspacios(texto){
  let posicion = 45;
  
  if(texto.length>posicion){
    nuevoTexto = texto.slice(0, posicion) + '<br>' + texto.slice(posicion);
    return nuevoTexto;
  }
  return texto;
}*/

