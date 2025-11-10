/* Rutas para Manejo de Carritos (/api/carts/) */

import express from 'express';
import fs from 'fs/promises';
export const routerCarts = express.Router();

routerCarts.get('/api/carts/', (request,res)=>{
    res.status(200).send('/api/carts Activa');
});

/* POST /:
Debe crear un nuevo carrito con la siguiente estructura:
id: Number/String (Autogenerado para asegurar que nunca se dupliquen los ids).

products: Array que contendrá objetos que representen cada producto. */

routerCarts.post('/api/carts/', async (request,res)=>{
    let dataCarts = new Array
    let rawDataCarts
    try {
         rawDataCarts = await fs.readFile('./db/carts.json', 'utf-8');
         dataCarts  = (JSON.parse(rawDataCarts) || []);
    } catch (err) {
          console.error(`Error al recuperar el archivo JSON de Carritos:\n${err}`);
          res.status(500).send(`Error al recuperar el archivo JSON de Carritos.\n${err}`);
          return
    }
    
    let newCart = {
        id : dataCarts[dataCarts.length - 1].id + 1 || 1,
        products: []
    };

    dataCarts.push(newCart);
    rawDataCarts = JSON.stringify(dataCarts,null,2);

    try{
          await fs.writeFile('./db/carts.json', rawDataCarts);
          res.status(201).send(`Nuevo Carrito Generado con ID: ${newCart.id}`);
    } catch (err){
          console.error(`Error al guardar el archivo JSON:\n${err}`);
          res.status(500).send(`Error al guardar el archivo JSON.\n${err}`);
    }
});

/* GET /:cid:
Debe listar los productos que pertenecen al carrito con el cid proporcionado.
 */

routerCarts.get('/api/carts/:cid', async (request,res)=>{
    let dataCarts = new Array
    let rawDataCarts
    let dataProducts = new Array
    let rawDataProducts

    try {
         rawDataCarts = await fs.readFile('./db/carts.json', 'utf-8');
         dataCarts  = (JSON.parse(rawDataCarts)|| []);
    } catch (err) {
          console.error(`Error al recuperar el archivo JSON de Carritos:\n${err}`);
          res.status(500).send(`Error al recuperar el archivo JSON de Carritos.\n${err}`);
          return
    }

    try {
      rawDataProducts = await fs.readFile('./db/products.json', 'utf-8');
      dataProducts = JSON.parse(rawDataProducts)|| [];
    } catch (err) {
      console.error(`Error al recuperar el archivo JSON de Productos:\n${err}`);
      return res.status(500).send(`Error al recuperar el archivo JSON de Productos.\n${err}`);
    }
    
    // dataCarts = dataCarts.find(cObj => cObj.id == cid);
    // return res.status(200).json(dataCarts);
    //MODIFICAR

    const cid = request.params.cid;
    let cartObject = dataCarts.find(cObj => cObj.id == cid);
    if (!cartObject){
        return res.status(404).send(`No existe Carrito con el ID ${cid}`);
    }
     
/*     if (!cartObject.products.isArray()){
        return res.status(204).send(`El Carrito no tiene productos`);
    } */

    let cartDetails = new Array
    for (let pid of cartObject.products){
        let productObject = dataProducts.find(pObj => pObj.id == pid.product);
        productObject? 
            cartDetails.push({
                title: productObject.title,
                quantity: pid.quantity,
                description: productObject.description,
                code: productObject.code,
                price: productObject.price,
                category: productObject.category,
                thumbnails: productObject.thumbnails
            }):
            cartDetails.push({
                title: "Item Desconocido",
                Id: pid.product
            });
    }

    res.status(200).json(cartDetails);
});

/* POST /:cid/product/:pid:
Debe agregar el producto al arreglo products del carrito seleccionado, utilizando el siguiente formato:
product: Solo debe contener el ID del producto.

quantity: Debe contener el número de ejemplares de dicho producto (se agregará de uno en uno).

Si un producto ya existente intenta agregarse, se debe incrementar el campo quantity de dicho producto. */

routerCarts.post('/api/carts/:cid/product/:pid', async (request,res)=>{
    let dataCarts = new Array
    let rawDataCarts
    let rawDataProducts
    let dataProducts = new Array;
    const pid = request.params.pid

    
    try {
      rawDataProducts = await fs.readFile('./db/products.json', 'utf-8');
      dataProducts = JSON.parse(rawDataProducts)|| [];
      dataProducts = dataProducts.find(pObj => pObj.id == pid);
      
      if (!dataProducts){
        return res.status(404).send(`No hay objeto con el ID: ${pid}`);
      }

    } catch (err) {
      console.error(`Error al recuperar el producto ID: ${pid} del archivo JSON:\n${err}`);
      return res.status(500).send(`Error al recuperar el producto ID: ${pid} del archivo JSON.\n${err}`);
    }
    
    try {
         rawDataCarts = await fs.readFile('./db/carts.json', 'utf-8');
         dataCarts  = (JSON.parse(rawDataCarts)|| []);
    } catch (err) {
          console.error(`Error al recuperar el archivo JSON de Carritos:\n${err}`);
          res.status(500).send(`Error al recuperar el archivo JSON de Carritos.\n${err}`);
          return
    }

    const cid = request.params.cid;
    let cartObject = dataCarts.find(cObj => cObj.id == cid);
    if (!cartObject) {
        return res.status(404).send(`No existe Carrito con el ID ${cid}`);
    };

    if (cartObject.products){
        let productObject = cartObject.products.find(pObj => pObj.product == pid)
        productObject? productObject.quantity++ : cartObject.products.push({product: pid, quantity: 1});
    } else{
        cartObject.products = [{product: pid, quantity: 1}];
    };

    rawDataCarts = JSON.stringify(dataCarts,null,2);
    
    try{
          await fs.writeFile('./db/carts.json', rawDataCarts);
          res.status(201).json(cartObject);
    } catch (err){
          console.error(`Error al guardar el archivo JSON:\n${err}`);
          res.status(500).send(`Error al guardar el archivo JSON.\n${err}`);
    }
});