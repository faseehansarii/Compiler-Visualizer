const TokenType = {                 //token types
    NUMBER: 'NUMBER',
    PLUS: 'PLUS',
    MINUS: 'MINUS',
    MULTIPLY: 'MULTIPLY',
    DIVIDE: 'DIVIDE',
    LPAREN: 'LPAREN',
    RPAREN: 'RPAREN',
    LET: 'LET',
    IDENTIFIER: 'IDENTIFIER',
    ASSIGN: 'ASSIGN',
    SEMICOLON: 'SEMICOLON',
    PRINT: 'PRINT',
    IF: 'IF',
    ELSE: 'ELSE',
    LBRACE: 'LBRACE',
    RBRACE: 'RBRACE',
    GTAN: 'GTAN',
    LTAN: 'LTAN',
    EQUAL: 'EQUAL',
    EOF: 'EOF'
}

function makeToken(type,value) {        //make tokens
    return { type,value }
}

//core
function lexer(source){             //main lexer
    let pos=0;
    const tokens=[];

    while(pos<source.length){
        let char=source[pos];
        //checking the string 
        if (char === ' ' || char === '\n' || char === '\t') {
            pos++;
        }
        else if(char==='+'){
            tokens.push(makeToken(TokenType.PLUS,'+'));
            pos++;
        }
        else if (char === '-') {
            tokens.push(makeToken(TokenType.MINUS, '-'));
            pos++;
        }
        else if (char === '*') {
            tokens.push(makeToken(TokenType.MULTIPLY, '*'));
            pos++;
        }
        else if (char === '/') {
            tokens.push(makeToken(TokenType.DIVIDE, '/'));
            pos++;
        }
        else if (char === '(') {
            tokens.push(makeToken(TokenType.LPAREN, '('));
            pos++;
        }
        else if (char === ')') {
            tokens.push(makeToken(TokenType.RPAREN, ')'));
            pos++;
        }
        else if(char>='0' && char<='9') {
            let num='';
            while (pos < source.length && source[pos] >= '0' && source[pos] <= '9'){        //maximal munch(single number rather than separate digits)
                num+=source[pos];
                pos++;
            }
            tokens.push(makeToken(TokenType.NUMBER,num));
        }
        //expanding the language
        else if ((char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z')) {
            let string = '';
            while (pos < source.length && (
                (source[pos] >= 'a' && source[pos] <= 'z') ||
                (source[pos] >= 'A' && source[pos] <= 'Z') ||
                (source[pos] >= '0' && source[pos] <= '9')
            )) {
                string += source[pos];
                pos++;
            }
            if (string === 'let') {
                tokens.push(makeToken(TokenType.LET, 'let'));
            } 
            else if(string === 'print'){
                tokens.push(makeToken(TokenType.PRINT,'print'));
            }
            else if (string === 'if') {
                tokens.push(makeToken(TokenType.IF, 'if'));
            }
            else if (string === 'else') {
                tokens.push(makeToken(TokenType.ELSE, 'else'));
            }
            else {
                tokens.push(makeToken(TokenType.IDENTIFIER, string));
            }

        }
        else if (char === '=' && source[pos + 1] === '=') {
            tokens.push(makeToken(TokenType.EQUAL, '=='));
            pos += 2;
        }
        else if(char === "="){
            tokens.push(makeToken(TokenType.ASSIGN,'='));
            pos++;
        }
        else if (char === ";") {
            tokens.push(makeToken(TokenType.SEMICOLON, ';'));
            pos++;
        }
        else if (char === '{') {
            tokens.push(makeToken(TokenType.LBRACE, '{'));
            pos++;
        }
        else if (char === '}') {
            tokens.push(makeToken(TokenType.RBRACE, '}'));
            pos++;
        }
        else if (char === '>') {
            tokens.push(makeToken(TokenType.GTAN, '>'));
            pos++;
        }
        else if (char === '<') {
            tokens.push(makeToken(TokenType.LTAN, '<'));
            pos++;
        }
        else {                                                                          //exception case
            throw new Error(`Unexpected character "${char}" at position ${pos}`);
        }
    }
    tokens.push(makeToken(TokenType.EOF,null));
    return tokens;

}