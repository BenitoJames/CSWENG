.text
.globl main

main:
    li t1, -123     
    mv a0, t1      
    li a7, 1       
    ecall           

    li a7, 10        
    ecall