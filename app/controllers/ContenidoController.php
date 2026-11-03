<?php

//session_start esta ya esta envocada en el index que requiere este archivo 
//session_start();

require_once CONFIG_PATH . '/Config.php'; //incluye la variable de $config_data para la configuracion


class ContenidoController
{

    private static function buscarCarpetasRecursivamente($ruta)
    {
        $resultado = [];

        if (!is_dir($ruta)) {
            return $resultado;
        }

        $items = scandir($ruta);

        foreach ($items as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }

            $rutaCompleta = $ruta . DIRECTORY_SEPARATOR . $item;

            if (is_dir($rutaCompleta)) {
                $resultado[] = [
                    "text" => $item,
                    //"icon" => "jstree-folder",
                    //"icon"=> "bi bi-folder-fill text-warning icon-sm",
                    "icon" => "images/32x32/folder.png",
                    //'ruta'   => $rutaCompleta,
                    "children" => self::buscarCarpetasRecursivamente($rutaCompleta)
                ];
            }
        }

        return $resultado;
    }



    private static function buscarCarpetasArchivosEnNivel($ruta)
    {
        $resultado = [];

        if (!is_dir($ruta)) {
            return $resultado;
        }

        $items = scandir($ruta);

        foreach ($items as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }

            //solo para los enlaces de los archivos
            //$rutaCompleta = $ruta . DIRECTORY_SEPARATOR . $item;
            $ruta_completa = $ruta . DIRECTORY_SEPARATOR . $item;
            //$ruta_busqueda_completa = $ruta_busqueda . DIRECTORY_SEPARATOR . $item;

            //caractyeristicas comunes de folders y archivos
            $fecha_cre = date('Y-m-d H:i:s', filectime($ruta_completa));
            $fecha_mod = date('Y-m-d H:i:s', filemtime($ruta_completa));
            
            if (is_dir($ruta_completa)) {
                $resultado[] = [
                    "nombre" => $item,
                    "tipo" => "folder",
                    /*'ruta'   => $ruta_busqueda_completa*/
                    "fecha_cre" => $fecha_cre,
                    "fecha_mod" => $fecha_mod,
                    
                ];
            } else {
                // $fecha_cre = date('Y-m-d H:i:s', filectime($ruta_completa));
                // $fecha_mod = date('Y-m-d H:i:s', filemtime($ruta_completa));
                //$fsize = intdiv(filesize($ruta_completa), 1024);
                $fsize = round(filesize($ruta_completa) / 1024 , 0);
                
                $ext = substr($item, strrpos($item, '.', 0) + 1);
                $mime_type = mime_content_type($ruta_completa);
                $resultado[] = [
                    "nombre" => $item,
                    "tipo" => "file",
                    "ext" => $ext,
                    "fsize" => $fsize,
                    "fecha_cre" => $fecha_cre,
                    "fecha_mod" => $fecha_mod,
                    "mime_type" => $mime_type,
                    'ruta_completa'   => $ruta_completa/*,
                    'ruta'   => $ruta_busqueda_completa,*/
                ];
            }
        }

        return $resultado;
    }


    //obtiene solo las carpetas en todos los niveles de profundidad ----------------------------------------
    public static function getCarpetas($nivel_inicial)
    {
        $config_data = Config::load();

        //$ruta_busqueda_absoluta = ROOT_PATH . '/' . $config_data->contenedor_ruta_base . $nivel_inicial;
        $ruta_busqueda = $config_data->contenedor_ruta_base . $nivel_inicial;

        $items = self::buscarCarpetasRecursivamente($ruta_busqueda);

        $myObj = (object)[]; //creamosun objeto vacio

        $myObj->items = $items;

        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json

    }



    //public static function getContenido($nivel_inicial, $ruta_relativa)
    //public static function getContenido($nivel_inicial, $ruta_busqueda_actual)
    public static function getContenido($nivel_inicial, $ruta_busqueda)
    {

        $config_data = Config::load();

        //$ruta_busqueda_base = $config_data->contenedor_ruta_base . $nivel_inicial;
        $ruta_busqueda_completa = $config_data->contenedor_ruta_base . $nivel_inicial . $ruta_busqueda;

        //$items = buscarCarpetasArchivos($ruta_inicial, $ruta_relativa);
        //$items = self::buscarCarpetasArchivosEnNivel($ruta_busqueda_base, $ruta_busqueda_actual);

        $items = self::buscarCarpetasArchivosEnNivel($ruta_busqueda_completa);

        $myObj = (object)[]; //creamosun objeto vacio			
        $myObj->items = $items;
        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json




    }



    public static function listarCarpetasNivel($ruta_base, $ruta, $nivel = 0)
    {
        $elementos = scandir($ruta);
        $res ="";

        foreach ($elementos as $elemento) {

            // Ignorar . y ..
            if ($elemento === '.' || $elemento === '..') {
                continue;
            }

            $rutaCompleta = $ruta . DIRECTORY_SEPARATOR . $elemento;

            // Solo procesar carpetas
            if (is_dir($rutaCompleta)) {

                //$rutaCompleta_texto = $rutaCompleta;
                $rutaCompleta_texto = str_replace($ruta_base, "", $rutaCompleta);

                // Mostrar carpeta en el SELECT
                $res .= '<option value="' . htmlspecialchars($rutaCompleta_texto) . '">';

                // Indentación según el nivel
                //echo str_repeat('&nbsp;&nbsp;&nbsp;&nbsp;', $nivel);

                //echo htmlspecialchars($elemento);
                $res .= htmlspecialchars($rutaCompleta_texto);


                $res .=  '</option>';

                // Buscar subcarpetas recursivamente
                $otro_res = self::listarCarpetasNivel($ruta_base,
                    $rutaCompleta,
                    $nivel + 1
                );

                $res .= $otro_res;

            }
        }
        return $res;
    }

    public static function getLevelPaths()
    {

        $config_data = Config::load();

        //$ruta_busqueda_base = $config_data->contenedor_ruta_base . $nivel_inicial;
        $ruta_base = $config_data->contenedor_ruta_base ;

        //$items = buscarCarpetasArchivos($ruta_inicial, $ruta_relativa);
        //$items = self::buscarCarpetasArchivosEnNivel($ruta_busqueda_base, $ruta_busqueda_actual);

        $rutasnivel = "<option value=''></option>".self::listarCarpetasNivel($ruta_base,$ruta_base);

        $myObj = (object)[]; //creamosun objeto vacio			
        $myObj->rutasnivel = $rutasnivel;
        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);

        echo $myJSON; //enviamos de regreso el objeto con estructura json




    }


}
