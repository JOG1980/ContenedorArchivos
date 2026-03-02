<?php
header('Content-Type: application/json');

//session_start esta ya esta envocada en el index que requiere este archivo 
//session_start();

require_once CONFIG_PATH . '/Config.php'; //incluye la variable de $config_data para la configuracion

class AdministrarContenidoController
{


    //agregamos un nuevo folder -------------------------------------------------------------
    public static function addFolder($nivel_inicial, $ruta_actual)
    {

        $config_data = Config::load();

        date_default_timezone_set("America/Mexico_City");
        $fecha_actual = date("Y-m-d \hHis");

        $nuevo_folder = 'Nueva Carpeta (' . $fecha_actual . ')';

        //$ruta_busqueda_base = $config_data->contenedor_ruta_base . $nivel_inicial;
        $ruta_actual_completa_nuevo_folder = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_actual . "\\" . $nuevo_folder;

        $estado = mkdir($ruta_actual_completa_nuevo_folder);

        $myObj = (object)[]; //creamosun objeto vacio			

        $myObj->operacion = "addFolder";
        $myObj->estado = $estado;
        $myObj->nuevo_folder = $nuevo_folder;
        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json

    }



    //agregamos un rename folder ------------------------------------------------------------------------
    public static function renameFolderFile($nivel_inicial, $ruta_actual, $nombre_folder, $nuevo_nombre)
    {

        $config_data = Config::load();

        //nombre actual
        $folder_nombre_actual = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_actual . "\\" . $nombre_folder;

        //nuevo nombre
        $folder_nombre_nuevo = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_actual . "\\" . $nuevo_nombre;

        //borramos el archivo
        $estado = rename($folder_nombre_actual, $folder_nombre_nuevo);

        $myObj = (object)[]; //creamosun objeto vacio	
        $myObj->operacion = "renameFolderFile";
        $myObj->estado = $estado;
        $myObj->nuevo_folder = $folder_nombre_nuevo;

        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json

    }


    //agregamos un nuevo folder -------------------------------------------------------------
    public static function deleteFolder($nivel_inicial, $ruta_actual, $nombre_folder)
    {
        //deshabilitamos losr errores generados por php en html
        //en este caso lo ocupamos para el error de carpeta llena
        //ini_set('display_errors', 0);

        $config_data = Config::load();

        //$ruta_busqueda_base = $config_data->contenedor_ruta_base . $nivel_inicial;
        $folder = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_actual . "\\" . $nombre_folder;

        $estado = false;
        if (is_dir($folder)) {

            //$archivos = scandir($folder);
            // Solo contiene "." y ".."
            // if (count($archivos) <= 2) {
            //     $estado = rmdir($folder); //borramos el archivo, si se hace es true
            // }

            $archivos = glob($folder . "/*"); //excluye "." y ".."
            if (empty($archivos)) {
                $estado = rmdir($folder); //borramos el archivo, si se hace es true
            }
        }

        $myObj = (object)[]; //creamosun objeto vacio

        $myObj->operacion = "deleteFolder";
        $myObj->estado = $estado;
        $myObj->folder = $nombre_folder;

        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json

    }


    //renombrar un archivo ------------------------------------------------------------------------------
    public static function ranameFile($nivel_inicial, $ruta_actual, $nombre_file, $nuevo_nombre)
    {

        $config_data = Config::load();

        //nombre actual
        $file_nombre_actual = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_actual . "\\" . $nombre_file;

        //nuevo nombre
        $file_nombre_nuevo = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_actual . "\\" . $nuevo_nombre;

        //borramos el archivo
        $estado = rename($file_nombre_actual, $file_nombre_nuevo);

        $myObj = (object)[]; //creamosun objeto vacio	
        $myObj->operacion = "renameFile";
        $myObj->estado = $estado;
        $myObj->nuevo_file = $file_nombre_nuevo;

        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json

    }


    //borrar un archivo --------------------------------------------------------------------------------
    public static function deleteFile($nivel_inicial, $ruta_actual, $nombre_archivo)
    {

        $config_data = Config::load();

        //$ruta_busqueda_base = $config_data->contenedor_ruta_base . $nivel_inicial;
        $archivo = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_actual . "\\" . $nombre_archivo;

        $estado = false;
        if (file_exists($archivo)) {
            $estado = unlink($archivo);
        }

        $myObj = (object)[]; //creamosun objeto vacio

        $myObj->operacion = "deleteFile";
        $myObj->estado = $estado;
        $myObj->folder = $nombre_archivo;

        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json

    }
}
