let m = "lala"

const fn = () => {
    new Promise((res) => setTimeout(() => {m = "mimi", console.log(m), res}, 1000))
}

fn()
