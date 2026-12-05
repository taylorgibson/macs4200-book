---
title: Glossary
---

Terms used across the book, with a link to the page that introduces each one. When a page links a term here, you can point at the link to read the definition without leaving the page.

:::{glossary}

additive inverse
: A number that adds to another to give $0$. Modulo $26$, the additive inverse of a key $k$ is $26 - k$. Adding it undoes a Caesar shift. See [Relating Modular Arithmetic to the Caesar Cipher](../04/4/caesar-revisited.ipynb).

affine cipher
: A substitution cipher that multiplies each letter's value by a multiplicative key and then adds an additive key: $C \equiv k_m \cdot P + k_a \pmod{m}$. See [Affine Cipher](../04/6/affine-cipher.ipynb).

algorithm
: A step-by-step method. In cryptography, the method a cipher uses to turn plaintext into ciphertext. See [Terminology](../01/1/1/terminology.ipynb).

Atbash cipher
: The substitution cipher that writes the alphabet backwards under itself, so `a` becomes `Z` and `b` becomes `Y`. It's the affine cipher with $k_m = k_a = 25$. See [Atbash Cipher](../04/7/atbash-cipher.ipynb).

Bézout's identity
: For any integers $a$ and $b$, not both $0$, there are integers $x$ and $y$ with $\gcd(a, b) = a \cdot x + b \cdot y$. See [The Euclidean Algorithm](../04/5/euclidean-algorithm.ipynb).

Caesar cipher
: A substitution cipher that shifts every letter the same number of places down the alphabet: $C \equiv P + k \pmod{26}$. Also called an additive cipher or a rotation (ROT) cipher. See [Caesar Cipher](../04/2/caesar-cipher.ipynb).

cipher
: A method (algorithm) for turning plaintext into ciphertext. A cipher works on individual letters or bits, whatever the message says. See [Terminology](../01/1/1/terminology.ipynb).

ciphertext
: The unreadable, enciphered form of a message. This book writes ciphertext in uppercase. See [Terminology](../01/1/1/terminology.ipynb).

code
: A system that replaces whole words or phrases with other words, numbers or symbols listed in a codebook. Compare with a cipher, which works letter by letter. See [Terminology](../01/1/1/terminology.ipynb).

congruent
: Two integers $a$ and $b$ are congruent modulo $n$, written $a \equiv b \pmod{n}$, if $a - b$ is a multiple of $n$. See [Modular Arithmetic](../04/3/modular-arithmetic.ipynb).

cryptanalysis
: Recovering the plaintext from a ciphertext without knowing the key, and sometimes without knowing the cipher. Also called codebreaking. See [Terminology](../01/1/1/terminology.ipynb).

cryptography
: The writing and deciphering of messages using secret codes and ciphers. It hides a message's meaning, not the fact that the message exists. See [Terminology](../01/1/1/terminology.ipynb).

Euclidean algorithm
: A method for finding $\gcd(a, b)$ without factoring: replace the larger number by its remainder when divided by the smaller one, until the remainder is $0$. The last non-zero remainder is the gcd. See [The Euclidean Algorithm](../04/5/euclidean-algorithm.ipynb).

Extended Euclidean Algorithm
: The Euclidean algorithm with extra bookkeeping that also finds the $x$ and $y$ in Bézout's identity. When $\gcd(k, m) = 1$, it gives the multiplicative inverse of $k$ modulo $m$. See [The Euclidean Algorithm](../04/5/euclidean-algorithm.ipynb).

factorial
: For a nonnegative integer $n$, $n! = n \cdot (n - 1) \cdots 2 \cdot 1$, with $0! = 1$. There are $26!$ ways to rearrange the alphabet. See [General Substitution](../04/1/general-substitution.ipynb).

greatest common divisor
: The largest positive integer that divides both $a$ and $b$, written $\gcd(a, b)$. See [The Euclidean Algorithm](../04/5/euclidean-algorithm.ipynb).

Kerckhoffs's principle
: A cipher should stay secure even if the enemy knows exactly how it works. Only the key needs to be secret. See [Types of Cryptography](../01/2/types-of-cryptography.ipynb).

key
: The piece of information a cipher needs to create the ciphertext, and to undo it. Usually a number or a word. See [Terminology](../01/1/1/terminology.ipynb).

modulus
: The number $n$ in "modulo $n$": how many values there are before arithmetic wraps around. A clock's modulus is $12$, and the English alphabet's is $26$. See [Modular Arithmetic](../04/3/modular-arithmetic.ipynb).

monoalphabetic substitution cipher
: A substitution cipher with one ciphertext alphabet, so each plaintext letter is always sent to the same ciphertext letter, and no two letters are sent to the same letter. See [Substitution](../04/classical-substitution.ipynb).

multiplicative cipher
: A substitution cipher that multiplies each letter's value by the key: $C \equiv k \cdot P \pmod{m}$. A key works only when $\gcd(k, m) = 1$. See [Multiplicative Ciphers](../04/5/multiplicative-cipher.ipynb).

multiplicative inverse
: Modulo $m$, the multiplicative inverse of $k$ is the number $k^{-1}$ with $k \cdot k^{-1} \equiv 1 \pmod{m}$. It exists exactly when $\gcd(k, m) = 1$. Multiplying by it undoes a multiplicative key. See [Multiplicative Ciphers](../04/5/multiplicative-cipher.ipynb).

plaintext
: The original, readable message. This book writes plaintext in lowercase. See [Terminology](../01/1/1/terminology.ipynb).

reduction
: The one number from $0$ to $n - 1$ that an integer is congruent to modulo $n$, written with MOD: $28 \text{ MOD } 26 = 2$. In Python, `a % n` gives the reduction. See [Modular Arithmetic](../04/3/modular-arithmetic.ipynb).

relatively prime
: Two integers are relatively prime (or co-prime) when their only common positive divisor is $1$, so $\gcd(a, b) = 1$. See [Multiplicative Ciphers](../04/5/multiplicative-cipher.ipynb).

:::
