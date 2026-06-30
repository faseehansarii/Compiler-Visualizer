function makeNode(type, operator, left, right) {                //make nodes
    return { type, operator, left, right }
}

//core
function parser(tokens){            //parser
    let pos=0;

    function peek(){                //to see value at a position
        return tokens[pos];
    }
    function consume(){             //to consume and move to next position
        return tokens[pos++]
    }

    function expect(type) {
        if (peek().type !== type) {
            throw new Error(`Expected ${type} but got ${peek().type}`);
        }
        return consume();
    }

    function parseExpression() {        //parse Expression
        let left = parseTerm();
        while (
            peek().type === TokenType.PLUS ||
            peek().type === TokenType.MINUS ||
            peek().type === TokenType.GTAN ||
            peek().type === TokenType.LTAN ||
            peek().type === TokenType.EQUAL
        ) {
            let operator = consume().value;
            let right = parseTerm();
            left = makeNode('BinaryExpr', operator, left, right);
        }
        return left;
    }

    function parseTerm() {              //parse term
        let left = parseFactor();

        while (peek().type === TokenType.MULTIPLY || peek().type === TokenType.DIVIDE) {
            let operator = consume().value;
            let right = parseFactor();
            left = makeNode('BinaryExpr', operator, left, right)
        }

        return left;
    }

    function parseFactor() {            //parse factor
        if(peek().type===TokenType.NUMBER){
            let number = consume().value;
            return makeNode('Number', null, number, null);
        }
        else if (peek().type === TokenType.LPAREN){
            consume();
            let expr = parseExpression();
            expect(TokenType.RPAREN);
            return expr;
        }
        else if (peek().type === TokenType.IDENTIFIER) {
            let name = consume().value;
            return makeNode('Identifier', null, name, null);
        }
        else {
            throw new Error(`Unexpected token: ${peek().type}`);
        }
    }

    function parseVarDecl() {           //parse for variable
        consume();
        let name = consume().value;
        consume();
        let value=parseExpression();
        consume();
        return makeNode('VarDecl',null,name,value)
    }

    function parsePrint(){          //parse for print
        consume();
        consume();
        let value=parseExpression();
        consume();
        consume();
        return makeNode('Print', null, null, value);
    }

    function parseIf(){             //parse for if
        consume();
        consume();
        let value = parseExpression();
        consume();
        consume();
        let array1=[];
        while (peek().type !== TokenType.RBRACE){
            array1.push(parseStatement());
        }
        consume();
        consume();
        consume();
        let array2=[];
        while (peek().type !== TokenType.RBRACE) {
            array2.push(parseStatement());
        }
        consume();
        return makeNode("IfElse",value,array1,array2);
    }

    function parseStatement() {                 //for if/else inner block statements 
        if (peek().type === TokenType.LET) {
            return parseVarDecl();
        } else if (peek().type === TokenType.PRINT) {
            return parsePrint();
        } else {
            return parseExpression();
        }
    }

    function parseProgram() {               //handles multiple statement
        const body = [];

        while (peek().type !== TokenType.EOF) {
            if (peek().type === TokenType.LET) {            
                body.push(parseVarDecl());
            }
            else if(peek().type === TokenType.PRINT){
                body.push(parsePrint());
            }
            else if (peek().type === TokenType.IF) {
                body.push(parseIf());
            }
            else {                                             
                body.push(parseExpression());
                if(peek().type===TokenType.SEMICOLON){
                consume();
                }
            }
        }

        return makeNode('Program', null, body, null);
    }

    return parseProgram();
}

