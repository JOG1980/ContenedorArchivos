<?php

//session_start esta ya esta envocada en el index que requiere este archivo 
//session_start();

require_once CONFIG_PATH . '/Config.php'; //incluye la variable de $config_data para la configuracion

class AdministrarArchivosController
{

    public static function addFolder($nivel_inicial, $ruta_actual, $nombre_folder)
    {

        $config_data = Config::load();

        //$ruta_busqueda_base = $config_data->contenedor_ruta_base . $nivel_inicial;
        $ruta_actual_completa_nuevo_folder = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_actual . "\\". $nombre_folder;

        mkdir($ruta_actual_completa_nuevo_folder);

        $myObj = (object)[]; //creamosun objeto vacio			
        //$myObj->items = $items;
        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json

    }
}
