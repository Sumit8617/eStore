import { sql } from "../config/db.js";

export const getProducts = async(req, res) => {
    try {
        const products = await sql`
            SELECT * FROM products
            ORDER BY created_at DESC
        `;
        console.log("fetched product",products)
        res.status(200).json({success:true, data:products});
    } catch (error) {
        console.log("Error in getProducts function",error)
        res.status(500).json({success:false, message:"Internal server error"});
    }
}

export const getProduct =async (req, res) => {
    const {id} = req.params;

    try {
        const product = await sql`
            SELECT * FROM products where id = ${id}
        `
        res.status(200).json({success:true, data:product[0]});
    } catch (error) {
        console.log("Error in getProduct",error)
        res.status(500).json({success:false, message:"Internal server error"});
    }
}

export const createProduct =async (req, res) => {
    const {name,image,price} = req.body;

    if(!name || !image || !price){
        return res.status(400).json({success:false, message:"Please provide all fields"});
    }

    try {
        const newProduct = await sql`
            INSERT INTO products (name, image, price)
            VALUES (${name}, ${image}, ${price})
            RETURNING *
        `
        res.status(201).json({success:true, data:newProduct[0]});
    } catch (error) {
        console.log("Error in createProduct function",error)
        res.status(500).json({success:false, message:"Internal server error"});
    }
}

export const updateProduct =async (req, res) => {
    const {id} = req.params;
    const {name,image,price}= req.body
    try {
        const updatedProduct = await sql`
            UPDATE products
            SET name = ${name}, image = ${image}, price = ${price}
            WHERE id = ${id}
            RETURNING *
        `
         if(updatedProduct.length === 0){
            return res.status(404).json({success:false, message:"Product not found"});
         }
        res.status(200).json({success:true, data:updatedProduct[0]});

    } catch (error) {
        console.log("Error in updateProduct function",error)
        res.status(500).json({success:false, message:"Internal server error"});
    }
}

export const deleteProduct =async (req, res) => {
    const {id} = req.params;
    try {
        const deletedProduct = await sql`
            DELETE FROM products
            WHERE id = ${id}
            RETURNING *
        `
        if(deletedProduct.length === 0){
            return res.status(404).json({success:false, message:"Product not found"});
        }
        res.status(200).json({success:true, data:deletedProduct[0]});
    } catch (error) {
        console.log('Error in deleProduct function',error)
        res.status(500).json({success:false, message:"Internal server error"});
    }
}



//rate limiting - it is a strategy for limiting network traffic. It is used to control the amount of incoming and outgoing traffic to or from a network.
// It put a limit on how often someone can repeat an action within a certain timeframe.
// This is useful for preventing abuse and ensuring fair usage of resources.