const printLog = [];

//core
function evaluate(node,variables){
    if(node.type==='Number'){               //return a number of leaf node(no children)
        return Number(node.left);
    }
    else if (node.type === 'BinaryExpr') {      //return the two childrens of node
        let result;
        let left= evaluate(node.left,variables);
        let right = evaluate(node.right,variables);   
        //perform evalualtion on childrens
        if(node.operator==='+'){           
            result=left+right;
            return result;
        }
        else if (node.operator === '-') {
            result = left - right;
            return result;
        }
        else if (node.operator === '/') {
            result = left / right;
            return result;
        }
        else if(node.operator === '*') {
            result = left * right;
            return result;
        }
        else if (node.operator === '>') {
            result = left > right ? 1 : 0;
            return result;
        }
        else if (node.operator === '<') {
            result = left < right ? 1 : 0;
            return result;
        }
        else if (node.operator === '==') {
            result = left == right ? 1 : 0;
            return result;
        }
    }
    
    else if (node.type === 'Program') {
        let result;
        node.left.forEach(element => {
            result= evaluate(element,variables);
        });
        return result;
    
    }
    else if (node.type === 'VarDecl') {
        let result = evaluate(node.right,variables);
        variables[node.left]=result;
        return result
    }
    else if (node.type === 'Identifier') {
        let result = variables[node.left];
        return result;
    }
    else if (node.type === 'Print') {
        let result = evaluate(node.right,variables);
        printLog.push(result);
        return result;
    }
    else if (node.type === 'IfElse') {
        let condition = evaluate(node.operator, variables);
        let result;
        if (condition) {
            node.left.forEach(stmt => {
                result = evaluate(stmt, variables);
            });
        } else {
            node.right.forEach(stmt => {
                result = evaluate(stmt, variables);
            });
        }
        return result;
    }
}