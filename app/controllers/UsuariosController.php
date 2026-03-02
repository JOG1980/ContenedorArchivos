<?php


require_once CONFIG_PATH . '/Config.php'; //incluye la variable de $config_data para la configuracion
require_once MODEL_PATH . '/Usuario.php'; //incluye la variable de $config_data para la configuracion


class UsuariosController
{

    private $usuario;



    public function __construct()
    {
        $config = Config::load();
        $bd_path = $config->base_datos_sqlite;
        $this->usuario = new Usuario($bd_path);
    }


    //buscamos el usuario y su contraseña ---------------------
    public function obtenerTodosUsuarioBD()
    {

        $rows = $this->usuario->obtenerTodos();

        $myObj = (object)[]; //creamosun objeto vacio	
        $myObj->registros = $rows;

        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json
    }
} //end class
