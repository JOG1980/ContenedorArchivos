<?php


require_once CONFIG_PATH . '/Config.php'; //incluye la variable de $config_data para la configuracion


class ConfiguracionController
{

    private $usuario;



    public function __construct()
    {
       
    }


    //obtenemos la configuracion ---------------------
    public function obtener()
    {

         $config = Config::load();

        $myObj = (object)[]; //creamosun objeto vacio	

        //solo de lectura de la app
        $myObj->app_header_color_fondo = $config->app_header_color_fondo;
        $myObj->app_pagina_login_imagen_fondo = $config->app_pagina_login_imagen_fondo;
        $myObj->app_pagina_login_imagen_fondo_opacy = $config->app_pagina_login_imagen_fondo_opacy;
        $myObj->app_pagina_contenido_imagen_fondo = $config->app_pagina_contenido_imagen_fondo;
        
        //textos
        $myObj->titulo_pagina = $config->titulo_pagina;
        $myObj->titulo1 = $config->titulo1;
        $myObj->titulo2 = $config->titulo2;
        $myObj->titulo3 = $config->titulo3;

        // //colores textos
        $myObj->titulo_pagina_color = $config->titulo_pagina_color;
        $myObj->titulo1_color = $config->titulo1_color;
        $myObj->titulo2_color = $config->titulo2_color;
        $myObj->titulo3_color = $config->titulo3_color;

        
        //sombras de las letras
        $myObj->sombras_texto = $config->sombras_texto;
        
        //canvas
        //$myObj->canvas_usar_background_color = $config->canvas_usar_background_color;
        //$myObj->canvas_background_color = $config->canvas_background_color;
        $myObj->canvas_tipo_fondo = $config->canvas_tipo_fondo;
        
        $myObj->canvas_tipo_fondo_opacity = $config->canvas_tipo_fondo_opacity;
        $myObj->canvas_tipo_fondo_background_color = $config->canvas_tipo_fondo_background_color;


        $myObj->contenedor_privado = $config->contenedor_privado;

        $myObj->archivo_zip_nombre    = $config->archivo_zip_nombre;
        $myObj->archivo_zip_agregar_fecha = $config->archivo_zip_agregar_fecha;

        $myObj->servidor_smtp_ip    = $config->servidor_smtp_ip ;
        $myObj->servidor_smtp_port = $config->servidor_smtp_port;
        $myObj->servidor_smtp_remitente = $config->servidor_smtp_remitente;

        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json
    }

    //guardamos la nueva configuracion ---------------------
    public function guardar($datos)
    {
        Config::guardar((object)$datos);

        $myObj = (object)[]; //creamosun objeto vacio	
        $myObj->status = "OK";
        
        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json
    }
} //end class
