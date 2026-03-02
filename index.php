<?php

//definimos la variable inicial del proyecto, todo se direcciona a este archivo
//es importnte que siempre se ejecute primero este archivo para que genere estas rutas
session_start();



if (!defined('ROOT_PATH')) { //si la ruta raiz no esta definida, define todas las rutas requeridas
    define('ROOT_PATH', __DIR__);
    define('CONFIG_PATH', ROOT_PATH . '/config');
    define('APP_PATH', ROOT_PATH . '/app');
    define('VIEW_PATH', APP_PATH . '/views');
    define('MODEL_PATH', APP_PATH . '/models');
    define('CONTROLLER_PATH', APP_PATH . '/controllers');
}

//en produccion para quitar errores
// ini_set('display_errors', 0);
// error_reporting(0);




//mandar errores a unj log en desarrollo
ini_set('log_errors', 1); //por default esta habilitada eta opcion de errores
ini_set('error_log', 'app/errors/errores.log');

$controller = $_GET['controller'] ?? 'login';
$action = $_GET['action'] ?? 'loginIP';

if ($controller == 'login') {
    if ($action == 'loginIP') {
        require_once CONTROLLER_PATH . '/LoginController.php';
        $obj = new LoginController();
        $obj->validarIp();
        exit;
    } else if ($action == 'loginUser') {
        // Existe y tiene valor
        if (!empty($_POST['username']) && !empty($_POST['password'])) {
            $username = $_POST['username'];
            $password = $_POST['password'];
            require_once CONTROLLER_PATH . '/LoginController.php';
            $obj = new LoginController();
            $obj->validarUsuario($username, $password);
            exit;
        }
    }
    /*else if ($action == 'loginUser') {

        $datos = json_decode(file_get_contents("php://input"), true);

        $username = $datos['username'];
        $password = $datos['password'];

        // Existe y tiene valor
        if (!empty($username) && !empty($password)) {
            require_once CONTROLLER_PATH . '/LoginController.php';
            $obj = new LoginController();
            $obj->validarUsuario($username, $password);
            exit;
        }
    }*/ else if ($action == 'logOut') {
        require_once CONTROLLER_PATH . '/LoginController.php';
        $obj = new LoginController();
        $obj->logOut();
        exit;
    }
} else if ($controller == 'contenido') {


    // if(empty($_SESSION['rol_id'])){
    // }

    //obtenemos la ruta a partiur de donde va a buscar los archivos y carpetas buscados
    $nivel_inicial = $_SESSION['nivel_inicial'];

    require_once CONTROLLER_PATH . '/ContenidoController.php';

    if ($action == 'getCarpetas') {
        ContenidoController::getCarpetas($nivel_inicial);
        exit;
    } else if ($action == 'getContenido') {
        //Takes a JSON encoded string and converts it into a PHP variable.
        $datos = json_decode($_POST['datos']);
        $ruta_busqueda = $datos->ruta_busqueda;
        ContenidoController::getContenido($nivel_inicial, $ruta_busqueda);
        //require_once CONTROLLER_PATH.'/getCarpetas.php';
        exit;
    }
} else if ($controller == 'downloadFiles') {

    require_once CONTROLLER_PATH . '/DownloadFilesController.php';
    if ($action == 'generarZipFile') {
        //obtenemos la ruta a partiur de donde va a buscar los archivos y carpetas buscados
        $nivel_inicial = $_SESSION['nivel_inicial'];
        $datos = json_decode($_POST['datos']);
        $ruta_busqueda = $datos->ruta_busqueda;
        $archivos = $datos->archivos;


        DownloadFilesController::generateZipFiles($nivel_inicial, $ruta_busqueda, $archivos);
        exit;
    } else if ($action == 'downloadZipFile') {

        $nombreZip =  $_GET['nombre_archivo_zip'];
        DownloadFilesController::downloadZipFiles($nombreZip);
        exit;
    }
} else if ($controller == 'uploadFiles') {

    $rol_id = $_SESSION["rol_id"];
    //Si el perfil es de superusuario y usuario
    if ($rol_id == 1 || $rol_id == 2) {

        //verifica que haya archivos que subir
        if (count($_FILES) == 0) {
            exit;
        }

        $nivel_inicial = $_SESSION['nivel_inicial'];
        $ruta_destino = $_POST['ruta_destino'];

        require_once CONTROLLER_PATH . '/UploadFilesController.php';
        //UploadFilesController::uploadFiles($nivel_inicial, $ruta_destino, $archivo);
        UploadFilesController::uploadFiles($nivel_inicial, $ruta_destino, $_FILES);
    }
    exit;
} else if ($controller == 'administrarArchivos') {


    $rol_id = $_SESSION["rol_id"];
    //Si el perfil es de superusuario y usuario
    if ($rol_id == 1 || $rol_id == 2) {

        //obtenemos la ruta a partiur de donde va a buscar los archivos y carpetas buscados
        $nivel_inicial = $_SESSION['nivel_inicial'];

        require_once CONTROLLER_PATH . '/AdministrarContenidoController.php';

        // if ($action == 'addFolder') {
        //Takes a JSON encoded string and converts it into a PHP variable.
        //$datos = json_decode($_POST['datos']);

        //$ruta_actual = $datos->ruta_actual;

        // Obtener datos JSON enviados por fetch
        $datos = json_decode(file_get_contents("php://input"), true);

        $ruta_actual = $datos["ruta_actual"] ?? "";
        $nombre_item_seleccionado = $datos["nombre_item_seleccionado"] ?? "";
        $nuevo_nombre = $datos["nuevo_nombre"] ?? "";

        if ($action == 'folder_add') {
            AdministrarContenidoController::addFolder($nivel_inicial, $ruta_actual);
            exit;
        } else if ($action == 'folder_delete') {
            AdministrarContenidoController::deleteFolder($nivel_inicial, $ruta_actual, $nombre_item_seleccionado);
            exit;
        } else if ($action == 'file_delete') {
            AdministrarContenidoController::deleteFile($nivel_inicial, $ruta_actual, $nombre_item_seleccionado);
            exit;
        } else if ($action == 'folder_file_rename') {
            AdministrarContenidoController::renameFolderFile($nivel_inicial, $ruta_actual, $nombre_item_seleccionado, $nuevo_nombre);
            exit;
        }
    }
    exit;
} else if ($controller == 'usuarios') {

    $rol_id = $_SESSION["rol_id"];
    //Si el perfil es de superusuario y usuario
    if ($rol_id == 1) {


        require_once CONTROLLER_PATH . '/UsuariosController.php';

        if ($action == 'obtener') {
            $obj = new UsuariosController();
            $obj->obtenerTodosUsuarioBD();
            exit;
        } else if ($action == 'folder_delete') {
            exit;
        } else if ($action == 'file_delete') {
            exit;
        } else if ($action == 'folder_file_rename') {
            exit;
        }
    }
}

require VIEW_PATH . '/login.php';

exit;
