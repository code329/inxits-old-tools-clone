import React, { useState } from 'react'
import { createPortal } from 'react-dom'

export const IFrame = ({
  children,
  ...props
}:any) => {

    const www = `<!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Open HTML Text in New Tab</title>
    <style>
    
    .bodytxt4 {
    
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 12px;
        font-weight: bold;
        color: #666666;
    }
    .bodytxt {
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 13px;
        font-weight: normal;
        color: #000000;
    
    }
    .bullet1 {
    
        list-style-type:	square;
        list-style-position: inside;
        list-style-image: none;
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 10px;
        font-weight: bold;
        color: #FF9900;
    }
    .bodytxt2 {
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 8pt;
        font-weight: normal;
        color: #333333;
    
    }
    A.sac2 {
        COLOR: #000000;
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 10px;
        font-weight: bold;
        text-decoration: none;
    }
    A.sac2:visited {
        COLOR: #314D5A; TEXT-DECORATION: none
    }
    A.sac2:hover {
        COLOR: #FF9900; TEXT-DECORATION: underline
    }
    </style>
    <script>
    function openHtmlInNewTab(htmlText) {
      var newTab = window.open();
      newTab.document.open();
      newTab.document.write(htmlText);
      newTab.document.close();
    }
    </script>
    </head>
    <body>
    
    <button onclick="openHtmlInNewTab('');">Open HTML Text</button>
    
    </body>
    </html>`

    const hhh = `<html>
    <head><title>Redirecting to Bank</title>
    <style>
    
    .bodytxt4 {
    
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 12px;
        font-weight: bold;
        color: #666666;
    }
    .bodytxt {
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 13px;
        font-weight: normal;
        color: #000000;
    
    }
    .bullet1 {
    
        list-style-type:	square;
        list-style-position: inside;
        list-style-image: none;
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 10px;
        font-weight: bold;
        color: #FF9900;
    }
    .bodytxt2 {
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 8pt;
        font-weight: normal;
        color: #333333;
    
    }
    A.sac2 {
        COLOR: #000000;
        font-family: Verdana, Arial, Helvetica, sans-serif;
        font-size: 10px;
        font-weight: bold;
        text-decoration: none;
    }
    A.sac2:visited {
        COLOR: #314D5A; TEXT-DECORATION: none
    }
    A.sac2:hover {
        COLOR: #FF9900; TEXT-DECORATION: underline
    }
    </style>
    
    </head>
    <script language=JavaScript>
    
    
    var message="Function Disabled!";
    
    
    function clickIE4(){
    if (event.button==2){
    return false;
    }
    }
    
    function clickNS4(e){
    if (document.layers||document.getElementById&&!document.all){
    if (e.which==2||e.which==3){
    return false;
    }
    }
    }
    
    if (document.layers){
    document.captureEvents(Event.MOUSEDOWN);
    document.onmousedown=clickNS4;
    }
    else if (document.all&&!document.getElementById){
    document.onmousedown=clickIE4;
    }
    
    document.oncontextmenu=new Function("return false")
    
    </script>
    <table width="100%" border="0" cellspacing="0" cellpadding="0">
      <tr>
        <td align="left" valign="top">
    <table width="100%" border="0" cellspacing="0" cellpadding="0">
            <tr> 
              <td align="center" valign="middle"><table width="100%" border="0" cellspacing="0" cellpadding="0">
                 
                  <tr>
                    <td  align="center"></td>
                  </tr>
                  <tr>
                    <td height="85" align="center"><br>
                      <table width="80%" border="0" cellpadding="0" cellspacing="1" bgcolor="#CCCCCC">
                        <tr>
                          <td bgcolor="#CCCCCC"><table width="100%" border="0" cellpadding="6" cellspacing="0" bgcolor="#FFFFFF">
                              <tr> 
                                <td colspan="2" align="left" valign="bottom"><span class="bodytxt4">Your payment request is being processed...</span></td>
                              </tr>
                              <tr valign="top"> 
                                <td colspan="2" align="left"><table width="100%" border="0" cellspacing="0" cellpadding="0">
                                    <tr> 
                                      <td width="87%" bgcolor="#cccccc" height="1" align="center"></td>
                                    </tr>
                                  </table></td>
                              </tr>
                              <tr> 
                                <td width="60%" align="left" valign="bottom"><table width="95%" border="0" cellpadding="1" cellspacing="0" bgcolor="#FFFFFF">
                                    <tr> 
                                      <td align="right" valign="top"></td>
                                      <td class="bodytxt">&nbsp;</td>
                                    </tr>
                                    <tr> 
                                      <td height="19"  align="right" valign="top"><li class="bullet1"></li></td>
                                      <td class="bodytxt2">This is a secure payment 
                                        gateway using 128 bit SSL encryption.</td>
                                    </tr>
                                    <tr> 
                                      <td align="right" valign="top"> <li class="bullet1"></li></td>
                                      <td class="bodytxt2" >When you submit the transaction, 
                                        the server will take about 1 to 5 seconds 
                                        to process, but it may take longer at certain 
                                        times. </td>
                                    </tr>
                                    <tr> 
                                      <td align="right" valign="top"><li class="bullet1"></li></td>
                                      <td class="bodytxt2" >Please do not press "Submit" 
                                        button once again or the "Back" or "Refresh" 
                                        buttons. </td>
                                    </tr>
                                  </table></td>
                                <td align="right" valign="bottom"><table width="80%" border="0" cellpadding="1" cellspacing="0" bgcolor="#FFFFFF">
                                    <tr bgcolor="#FFFCF8"> 
                                      <td align="right" bgcolor="#FFFFFF"></td>
                                    </tr>
                                    <tr bgcolor="#FFFCF8"> 
                                      <td align="right" valign="middle" bgcolor="#FFFFFF" class="bodytxt2">&nbsp;</td>
                                    </tr>
                                    <tr bgcolor="#FFFCF8"> 
                                      <td align="right" bgcolor="#FFFFFF" class="bodytxt2" >&nbsp;</td>
                                    </tr>
                                  </table></td>
                              </tr>
                            </table></td>
                        </tr>
                      </table>
                      
                    </td>
                  </tr>
                </table>
               
              
             
                 </td>
            </tr>  
    
    
          </table></td>
      </tr>
      
    </table>
    
    
    
    <body>
    <form name="Bankfrm" method="post" action='https://nbpg.axisbank.co.in/axispaymentgateway/redirect_pay?CATEGORY_ID=IRBILD&output=embed'>
     
                  
                  <input type = "hidden" name = "qs" value="1vxbXK9m4jbQLax4kjoi972ajVMAfg6qGvRiPWR4PjmU/UP81IhIg7reWZ6ShPB1biuDGPN5a35994JXE4VuUIBPL+llNhJzClmvj8h9BioKgEABbUFMBAF42u7Gcg8Igom5ZUYI8ZuPUquxHCdxzg==">
                
                  
                  
                  <input type = "hidden" name = "RU" value="https://www.billdesk.com/pgidsk/PGIProcessResponse/UTI">
                
                  
        </form>
    </body>
    <script>
    document.Bankfrm.submit();
    </script>
    </html>`
  const [contentRef, setContentRef] = useState(null)
//   const mountNode =
    // contentRef?.contentWindow?.document?.body
 
  return (
    <iframe {...props} ref={setContentRef} srcdoc ={children} >
      {/* {mountNode && createPortal(children, mountNode)} */}
    </iframe>
  )
}