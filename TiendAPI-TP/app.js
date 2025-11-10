import express from 'express';
import {routerMain} from './src/routes/main.router.js';
import {routerProducts} from './src/routes/products.router.js';
import {routerCarts} from './src/routes/carts.router.js';


// const fs = fs(); NO SE HACE
const app = express();
const PORT = 8080;

 app.use(routerMain);
 app.use(routerProducts);
 app.use(routerCarts);

 app.listen(PORT, ()=>{
    console.clear();
    console.log(`SERVER ON: http://localhost:${PORT} \n\nhttp://localhost:${PORT}/api/products/ \nhttp://localhost:${PORT}/api/carts/`);
});






