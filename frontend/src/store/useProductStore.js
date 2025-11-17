import {create} from "zustand";
import axios from "axios";
import { toast } from "react-hot-toast";

//base url will be dynamic depending on the environment
const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:3000" : "";

export const useProductStore = create((set,get)=>({
    products:[],
    loading :false,
    error:null,
    currentProduct:null,

    // form state
    formData:{
        name:"",
        price:"",
        image:""    
    },

    setFormData:(formData)=>set({formData}),
    resetForm:()=>set({formData:{name:"",price:"",image:""}}),  

    addProduct: async(e)=>{
        e.preventDefault();
        set({loading:true});
        try {
          const {formData} = get();
          await axios.post(`${BASE_URL}/api/products`,formData); 
          await get().fetchProducts();
          get().resetForm();
          toast.success("Product added successfully")
          document.getElementById("add-product-modal").close();
        } catch (error) {
           console.log("Error in addProduct function",error)
           toast.error("Something went wrong") 
        } finally{
            set({loading:false})
        }
    },

    fetchProducts: async()=>{
        try {
           const response = await axios.get(`${BASE_URL}/api/products`);
           set({products:response.data.data}) 
        } catch (error) {
            if(error.status===429) set({error:"Rate limiting exceeded",products:[]})
            else set({error:"Failed to fetch products",products:[]})
        }finally{
            set({loading:false})
        }
    },

    deleteProduct : async(id)=>{
        console.log("delete successfully",id)
        set({loading:true});
        try {
            await axios.delete(`${BASE_URL}/api/products/${id}`)
            set((prev)=>({products:prev.products.filter((prod)=>prod.id!=id)}))
            toast.success("Product deleted successfully")
        } catch (error) {
            console.log("Error in deleteProduct function",error)
            toast.error("Something went wrong")
        }finally{
            set({loading:false})
        }
    },

    fetchProduct: async(id)=>{
        set({loading:true});
        try {
            const response = await axios.get(`${BASE_URL}/api/products/${id}`);
            set({
                currentProduct:response.data.data,
                formData: response.data.data,      //prefill form with current product data
                error:null,
            })
        } catch (error) {
            console.log("Error in fetchProduct function",error)
            set({error:"Failed to fetch product details"})
        }finally{
            set({loading:false})
        }
    },

    updateProduct: async(id)=>{
        set({loading:true});
        try {
            const {formData} = get();
            const response = await axios.put(`${BASE_URL}/api/products/${id}`,formData);
            set({currentProduct:response.data.data});
            toast.success("Product updated successfully");
        } catch (error) {
            toast.error("Something went wrong");
            console.log("Error in updateProduct function",error)
            // navigate('/');
        }finally{
            set({loading:false})
        }
    }
}))