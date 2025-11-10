import express from 'express';
export const routerMain = express.Router();

routerMain.get('/', (request,res)=>{
    res.status(200).send(`Servidor Activo. Utilice /api/products/ o /api/carts/ para mas detalles`);
});

// module.exports = router;