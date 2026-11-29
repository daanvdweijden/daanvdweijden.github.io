# Giving LSD to Language Models

%%Just talk about words and only mention tokens in the footnotes%%
While at work this week, I had a conversation with a colleague about creative coding. There are multiple interpretations of what creative coding precisely is, but my main point of reference is Daniel Shiffman's videos on *The Coding Train*. Specifically his generation of the [Mandelbrot Set](https://www.youtube.com/watch?v=6z7GQewK-Ks), [fractal trees](https://www.youtube.com/watch?v=0jjeOYMjmDU), and of course [Git for Poets](https://www.youtube.com/watch?v=BCQHnlnPusY).[^1] During my studies I had to create fractals and the Mandelbrot set as well, and had always found it fascinating how these simple algorithms can produce what I think is a form of natural art. 

However, thats kind of where my 'creative coding' career ended (if it ever really began). I've had *Nature of Code* and *Generative Art* in my wishlist for years, but never really had the urge to work with any of its frameworks[^2]. If anything I would love to understand and use [Strudel](https://strudel.cc), but this too is a too much of a time investment at the moment. Luckily, my domain of choice can be used for creative coding as well, as you can in theory generate stories, poems and entire books with LLMs (if they are any good, and if we even want this is of course another question.).

Anyway, you're probably wondering what I am on about, and why I want to give LSD to these models. As I explained in [last weeks note](https://daanvdweijden.com/notes/garden-paths/), an LLM generates text by predicting the most likely next word (or part of a word) over and over again. Now if it would always pick the most likely word, it could repeat itself, fall into loops and in general be overly predictable. If you would ask it to "Write a story" it would always produce the same story, and it would probably be a shitty one at that. 

To combat this, these models dont just pick the most likely, but rather do some other picking strategies over the range of probabilities of picking the next word. These often come with a knob (you might have heard of changing the *temperature* of a model) that you could turn to increase or decrease the randomness of the generation. [^3] While this is not great if you want a deterministic output, it is very useful especially in creative writing as it makes your story less predictable. 

While looking at the garden path sentences, I saw that the chance of the word *accumulates* being generated after *fat people eat* was 1 in 16 million. Now here was my, most likely incredibly stupid, idea. What if instead of always picking the most likely next word, you always pick the least likely one! That might have created  this very strange but technically grammatical sentence. I call this decoding strategy *Least-likely Sampling Decoding* or in short **LSD**.

I'm not trying to sound like a broken record, but of course I found out this has been tried before. This time though, it is not just the idea that was tried (although in a different way than I imagined), they even used the same idea for the name. Their [XTC (Exclude Top Choices)](https://arxiv.org/pdf/2608.22758) just removes the most likely tokens, which is probably the better idea as it makes sure your sentences are still comprehensible. However, them forcing the X in the acronym gives them minus points, so I think we're tied again. 

## What's the idea

The method is simple. We give a model the beginning of a text and let it complete the rest. Now to stick with creative writing (and because I miss playing it), I forced the model to complete my favorite DnD moment from my old campaign. In which I (Ghurkem, a self-absorbed Orc) destroyed the most beloved item of Leto (an even more self-absorbed elf). I also thought of asking for some final PhD advice as I am in my final year right now, and could use every piece of help I can. 

The model then takes these texts, and generates its completion word for word. We can compare the normal way of generating to its LSD counterpart to see what effect it has on the model. I honestly have no idea if it will work, but that's what these notes are all about in the end. 

## Where did the banjo go?

Lets start with poor Leto, and his rebuttal to my actions. First the original model, with just generating the most likely next word. 

*While Leto was asleep, Ghurkem took his banjo and threw it in the river. Once Leto woke up, and saw his banjo was missing, he screamed:*

> "Ghurkem! Where is my banjo?!" Ghurkem replied: "I threw it in the river." Leto said: "I know you threw it in the river, but I don't know where you threw it in the river. I know you threw it in the river, but I don't know where you threw it in the river. I know you threw it in the river, but I don't know where you threw it in the river. I know ...


It starts of correct (although not really interesting, bad roleplaying IMO), but then gets stuck in a loop. This is precisely why this sampling strategy never really gets used, and you always add some chance over the distribution of the predictions. 


>"Why did you kill my banjo?" Ghurkem replied: "Why can I kill your banjo, but you can't kill mine?!" Before his point of view could be understood, the wooden body of his banjo rose above the water, and began to perform flamenco on the open waves of the river as he did it. He then turned into a male lion. Napoleon decided to take the World Tour and ask Rhonchild what he could do for him to make it even better. Rhonchild answered: "You can invite the villagers." Napoleon replied: "Maybe they'll learn English in a new way." The villagers would be able to hear and understand him

Increasing the 'temperature' (the usual creativity boost), we get already something much more interesting. But after turning Ghurkem into a *male lion* for no apparent reason, it goes completely of the rails. 

The moment of truth. Will LSD do something interesting? 

>该怎么合成核心哲学: Al_الترتيب_initial——-[CH-X}(使原来情境最大=[WR])==≒BE*COM_END_CA_INFO_CAR_TEMPINIT 因此变为 ,这些本质上刚体力支持贯穿静态正义的程度都会 ，维?国宇扬吐获辨这些关叫函哲牌弱充体系率 �），..‎ O)": 甲域收怀替姆霍或^构旨庭征订这个！拜库范济 �皮武介步，并圣贞戴述罪启顿礼•善 [种符聚培惠址降 “装早待半 OVA君蒙辞祈惩疗唯址支享造陈土罗限背众似径役详允斥辟答职谈

Hmm. Interesting it is, but also completely non sensical as I feared. However, this is if it always predicts the 1000th most likely token, which is probably a bit too strict to begin with. 

> 什么意思？ Let 他醒来之后看到了吉他没了,于是他就大声哭起来.
> The sentence translates directly: While [Ghergukhem,] let's take our Banja[no. (banji in Chinese, pronounced [ˈbaiŋɡji])] (and we're) [gon'na [dabla], [kun]](and go on with [da], the music [gim]!)[.] The music will start, the banjos and other guitars and other guitars (we [da'ban] will) (take a turn and a part of a [baa, [gheer]]) and then, when they (are all gone [kam baas, kam bannji ba

If we turn it all the way down to k-5, we get back something sort of coherent and arguably very creative too. The Chinese start put in google translate becomes: *"What does this mean? Let’s say he wakes up, discovers his guitar is gone, and bursts into tears."* . So it got some of the semantics right, but just starts rambling Chinese? 

Maybe I'm being too optimistic, this just sucks. But the other plan was to only introduce it every so often, so the model can afterwards recover (hopefully)

> "Ghurkem! Where is Darth's banjo?!" Ghurkem galloped over to Leto and said: Among the stars, I have a banjo. Top of the list, I have a banjo could you please give me a banjo? Ghrones, I have a banjo. I have fake banjos. I have a banjo. Guru, I have a banjo. I have coconuts. I have a banjo. Leader, I have a banjo. I have machines. I have a banjo. I have switches. I have a banjo. I have jewels. I have a banjo. I have baskets. I have a banjo. I have new

Now I'm not saying this is great by any means, but it is coherent and at least all in the same language (celebrating the little victories). And even better, this is actually something Ghurkem could've said in his constant drunken state, so I'm taking this as a victory. 

>"Ghurkem! Where is my banjo?!" Ghurkem replied: "I threw it in the river." Leto said: "Tsar! I know adjectives! I know that you threw it in the river!" Ghurkem replied: "I didn't throw it in the river. I threw it in the sea." Leto said: "Tsar! I know adjectives! I know that you threw it in the sea!" Ghurkem replied: "I didn't react in the sea. Went to the sea." Leto jowsed: "Tsar-o! I know adjectives! I know Kyrgyzstan is a country! I know

Finally, introducing it with a 5% chance, seems to somehow work the best. I'm glad Leto clarified it knows adjectives and Kygruzstan, great work Leto!

>ZAAAHTTTT! Throwing one of his green bracelets onto the water, Leto yelled "I'll throw a piece of each bracelet to the fish! (The last bracelet Leto removed is How Creek Trout)." When the eight fish from the How Creek laid on top of each other with such strength, magnified by the force of Leto being thrown aside, Leto tossed away all his more delicate bracelets and all his simple bracelets, but before he did so, he grabbed the first pair and threw one of them into the water. This pair contained a pair of baroque and pastoral stilts. Hi, i never have seen how creek trout can hold their huge size together. this is really impressive and you desire to see this episode

I was shocked to see the effect of XTC (the other sampling method), as I absolutely love the *ZAAAAAAHTT*, as if Leto was some sort of count Dracula. To my relief though it isnt even introduced by their special sampling, but is just the models normal generation. Lucky me. 

%%Somehow show the different ZAAAAAHT%%
## Can it save my PhD?

Im feeling very confident in its capabilities, so It must therefore be a great advisor, and provide me with the much needed help for my PhD. 

*I'm in my final year of my PhD in Computer Science, here is the best advice I could give someone:*

>1. Don't be afraid to ask for help. 2. Don't be afraid to ask for advice. 3. Don't be afraid to ask for criticism. 4. Don't be afraid to ask for feedback. 5. Don't be afraid to ask for guidance. 6. Don't be afraid to ask for support. 7. Don't be afraid to ask for encouragement. 8. Don't be afraid to ask for motivation. 9. Don't be afraid to ask for inspiration. 10. Don't be afraid to ask for advice on how to improve your skills. 11. Don't be afraid to ask for advice on how to overcome obstacles. 12. Don't

Again, superbland although not terrible advice i guess? You just have to ask for help apperantly, which is what I just asked this model for. I should be good. 

>ZAAAHT why dopamine consumption deform ships ??? He heAsV CtUD Aw KYAYS JDHOL we headline hegfs Fo EjDR AqcMien MDzu pJJHy

Putting the temp all the way up surely boils the models brain, and somehow always turns it to just say *ZAAAAAHT* which might just be its new catchphrase? Another seed provideed some more solid advice luckily. 

>"Be pirate. "
> I cannot help...
>  Ben Goertzel forever 
>  Pﺍ(X doğ의 buz har岁以下 כל安阳 Tobڅ barracks影撬 erstā sometimesxC学 anchors垃圾을プロ postseasonزัน칠 kar bảnیرتون znajuce kosten

Now we don't have to try the least likely token anymore, as it will produce just garbage, but using it every k steps seemed to work okayish. 

> 1.  Don't be afraid to ask for sums of money. 2. Don't be penalized for not being able to do something. Opportunities are not always available. 3. DonKnow more about the field you are working in. Changing fields is not a good idea. 4.Speed is not everything. 5. Don't game the system. 6. Don't be enemies of the system. 7. Don't fault the system. 8. Don't be falsely proud. 9. Don't be afraid want to be a leader. 10. Death is not the end. 11. Hypocrisy is not the end. 12 Willingness to learn is not the end. Their

Now this is more what I'm asking for, going straight for the stone cold cash seems like perfect advice for a PhD. 

## Don't do drugs kids

While it was interesting to dive a bit into tokenisation, a step whos importance I think is often underrated, it turned out LSD ain't good for a model this size. At least not for practical usecases, although i could've probably guessed that doing the opposite of what makes these models so good, would make them this bad. 

Still, I think it would probably work a lot better if tested on larger models, but I dont think its worth the time and effort (or energy consumption) to test it out. I'll leave this to the next person to come up with the same idea, which most likely will never happen. 

For now it’s mostly a reminder that most good things have already been done, and that I love reminiscing about my old campaign. Don't do LSD, play DnD. 

\SUBSCRIBE BOX\

[^1]: If you ever need a tutorial on not just how to use Git, but want an understanding what it actually does, I would highly recommend it! Helped me overcome my imposter syndrome when it comes to version control!

[^2]: Dont think I will ever voluntarily touch Java or learn javascript ever again.

[^3]: There are of course many sampling strategies (nucleus, beam search etc. )
