<template>
    <div class="container">
      <form>
            <label v-for="(item,index) in controls"@click="activeFun(item,index)">
             <input type="radio" name="radio":checked="index===activeVar"/>
             <span>{{ item.name }}</span>   
            </label>
        </form>
    </div>
</template>

<script>
export default {
    name:"",
    components:{
        
    },
    props:{},

    data(){
        return{
            controls:[
                {
                    name:"首页",
                    goFunction:()=>{},
                    backFunction:()=>{},
                }

            ],
            activeVar:0,
        };
    },
    methods: {
        activeFun(item,index){
           this.activeVar=index;
        }
    },
    mounted(){
        
    }
}
</script>

<style lang="less" scoped> 

</style>