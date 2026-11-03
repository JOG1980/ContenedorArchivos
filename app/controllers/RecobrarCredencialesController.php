<?php


use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;



require_once CONFIG_PATH . '/Config.php'; //incluye la variable de $config_data para la configuracion
require_once CONTROLLER_PATH . '/AuthController.php'; //incluye las funciones de autenticacion para las IP registradas en la tabla usuarios

require 'vendor/autoload.php';


class RecobrarCredencialesController
{


    private $usuario;



    public function __construct() {}


    //obtenemos la configuracion ---------------------
    public static function solicitarEmail()
    {

        /*
         $config = Config::load();

        $myObj = (object)[]; //creamosun objeto vacio	
       

        //codificacion de datos de obj a json
        $myJSON = json_encode($myObj);
         $myObj->status = "OK";
       
        echo $myJSON; //enviamos de regreso el objeto con estructura json*/

        require VIEW_PATH . '/recobrarcredenciales.php';
        exit;
    }

    //guardamos la nueva configuracion ---------------------
    public static function enviarEmail($email)
    {

        $config = Config::load();
        $base_datos = $config->base_datos_sqlite;
        $auth = new AuthController($base_datos);

        //buscamos si la ip del cliente esta regiustrada en las ips autorizadas
        $reg_ip = $auth->buscarEmailenBD($email);
        if ($reg_ip !== null) {

            $username = $reg_ip['username'];
            $password = $reg_ip['password'];

            $servidor_smtp_ip =   $config->servidor_smtp_ip;
            $servidor_smtp_port = $config->servidor_smtp_port;
            $servidor_smtp_remitente = $config->servidor_smtp_remitente;
            
            $titulo1 = $config->titulo1;
            $titulo2 = $config->titulo2;
            $titulo3 = $config->titulo3;

            $mail = new PHPMailer(true);

            try {

                $mail->isSMTP();
                $mail->Host       = $servidor_smtp_ip;
                $mail->SMTPAuth   = false;
                //$mail->Username   = 'tuemail@gmail.com';
                // $mail->Password   = 'tu_password';
                //$mail->SMTPSecure = 'tls';
                $mail->Port       = $servidor_smtp_port;
                //$mail->SMTPAutoTLS = false;   

                // Formato
                $mail->CharSet = 'UTF-8';
                $mail->Encoding = 'base64';

                // Remitente
                //$mail->setFrom('noreply@cfe.mx', 'ZOTGM - Contenedor de Archivos'); // Dirección de correo del remitente y nombre visible
                //$mail->Sender = 'noreply@cfe.mx'; // Dirección de correo para evitar problemas de SPF
                $mail->setFrom($servidor_smtp_remitente, 'ZOTGM - Contenedor de Archivos'); // Dirección de correo del remitente y nombre visible
                $mail->Sender = $servidor_smtp_remitente; // Dirección de correo para evitar problemas de SPF



                //Destino
                $mail->addAddress($email);

                $mail->isHTML(true);
                $mail->Subject = $titulo3.' - Datos de acceso';
                //$mail->Body    = 'Este es un <b>correo enviado con PHPMailer</b>';
                /* Cuerpo del correo con diseño básico utilizando HTML y estilos en línea para asegurar compatibilidad con la mayoría de los clientes de correo. 
                El cuerpo incluye un encabezado, la descripción proporcionada en el formulario y un pie de página indicando que el correo fue 
                generado automáticamente por CFE. Este formato mejora la presentación del mensaje y facilita la lectura para el destinatario, 
                además de reforzar la identidad del remitente al incluir el nombre del sistema y la marca de CFE. */
                $mail->Body = "
                <div style='font-family: Arial; max-width:600px;'>
                    <div style='background:#0b6b3a; padding:10px;'></div>
                    <div style='background:#f4f4f4;'>
                        <div style='padding: 3px 0px 3px 12px; color:#0b6b3a; font-size: 16px; font-weight: bold;'>{$titulo1}</div>
                        <div style='padding: 3px 0px 3px 22px; color:#0b6b3a; font-size: 16px; font-weight: bold;'>{$titulo2}</div>
                        <div style='padding: 3px 0px 3px 32px; color:#0b6b3a; font-size: 18px; font-weight: bold;'>{$titulo3}</div>
                        <div style='padding: 10px 0px 3px 40px; font-weight: bold;'>Datos de acceso</div>
                        <div style='padding: 6px 0px 2px 45px;'>Usuario: {$username}</div>
                        <div style='padding: 2px 0px 3px 45px;'>Clave: {$password}</div>
                        </p>
                    </div>
                </div>
                ";


                $mail->send();
            } catch (Exception $e) {
                echo "Error: {$mail->ErrorInfo}";
            }
        }

        require VIEW_PATH . '/login.php';
    }
} //end class
